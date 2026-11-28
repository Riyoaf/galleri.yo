import fs from "fs/promises"
import path from "path"
import { getNeonSql } from "./db"

const ANALYTICS_FILE_PATH = path.join(process.cwd(), "data", "analytics.json")

interface LocalViewRecord {
  path: string
  visitorId: string
  dateKey: string
  viewedAt: string
}

export interface DailyAnalyticsPoint {
  date: string
  label: string
  views: number
  visitors: number
}

export interface PageAnalyticsItem {
  path: string
  views: number
  visitors: number
}

export interface AnalyticsSummary {
  totalViews: number
  uniqueVisitors: number
  todayViews: number
  todayVisitors: number
  last7Days: DailyAnalyticsPoint[]
  topPages: PageAnalyticsItem[]
}

function getTodayDateKey(): string {
  // Use Asia/Jakarta (WIB) date key YYYY-MM-DD for consistent Indonesian daily grouping
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date())
  } catch {
    return new Date().toISOString().split("T")[0]
  }
}

function getLast7DateKeys(): { date: string; label: string }[] {
  const days: { date: string; label: string }[] = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000)
    let dateKey: string
    let label: string
    try {
      dateKey = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(d)
      label = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
      }).format(d)
    } catch {
      dateKey = d.toISOString().split("T")[0]
      label = dateKey.slice(5)
    }
    days.push({ date: dateKey, label })
  }
  return days
}

async function ensureAnalyticsTable() {
  const sql = getNeonSql()
  if (!sql) return null
  await sql`
    CREATE TABLE IF NOT EXISTS page_views (
      id SERIAL PRIMARY KEY,
      path VARCHAR(255) NOT NULL,
      visitor_id VARCHAR(100) NOT NULL,
      date_key VARCHAR(10) NOT NULL,
      viewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `
  await sql`CREATE INDEX IF NOT EXISTS idx_page_views_date_key ON page_views(date_key)`
  return sql
}

async function readLocalAnalytics(): Promise<LocalViewRecord[]> {
  try {
    const raw = await fs.readFile(ANALYTICS_FILE_PATH, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function writeLocalAnalytics(records: LocalViewRecord[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(ANALYTICS_FILE_PATH), { recursive: true })
    await fs.writeFile(ANALYTICS_FILE_PATH, JSON.stringify(records.slice(-5000)), "utf-8")
  } catch (err) {
    console.warn("Gagal menyimpan analytics lokal:", err)
  }
}

export async function recordPageView(pagePath: string, visitorId: string): Promise<void> {
  const cleanPath = (pagePath || "/").slice(0, 255)
  const cleanVisitor = (visitorId || "anonymous").slice(0, 100)
  const dateKey = getTodayDateKey()

  try {
    const sql = await ensureAnalyticsTable()
    if (sql) {
      await sql`
        INSERT INTO page_views (path, visitor_id, date_key)
        VALUES (${cleanPath}, ${cleanVisitor}, ${dateKey});
      `
      return
    }
  } catch (err) {
    console.warn("Neon analytics insert fallback to local:", err)
  }

  const records = await readLocalAnalytics()
  records.push({
    path: cleanPath,
    visitorId: cleanVisitor,
    dateKey,
    viewedAt: new Date().toISOString(),
  })
  await writeLocalAnalytics(records)
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const todayKey = getTodayDateKey()
  const daysMeta = getLast7DateKeys()

  try {
    const sql = await ensureAnalyticsTable()
    if (sql) {
      const [totalsRows, todayRows, dailyRows, topRows] = await Promise.all([
        sql`SELECT COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS visitors FROM page_views`,
        sql`SELECT COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS visitors FROM page_views WHERE date_key = ${todayKey}`,
        sql`SELECT date_key, COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS visitors FROM page_views WHERE date_key >= ${daysMeta[0].date} GROUP BY date_key`,
        sql`SELECT path, COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS visitors FROM page_views GROUP BY path ORDER BY views DESC LIMIT 6`,
      ])

      const dailyMap = new Map<string, { views: number; visitors: number }>()
      for (const r of dailyRows as any[]) {
        dailyMap.set(r.date_key, { views: r.views || 0, visitors: r.visitors || 0 })
      }

      return {
        totalViews: (totalsRows[0] as any)?.views || 0,
        uniqueVisitors: (totalsRows[0] as any)?.visitors || 0,
        todayViews: (todayRows[0] as any)?.views || 0,
        todayVisitors: (todayRows[0] as any)?.visitors || 0,
        last7Days: daysMeta.map((d) => ({
          date: d.date,
          label: d.label,
          views: dailyMap.get(d.date)?.views || 0,
          visitors: dailyMap.get(d.date)?.visitors || 0,
        })),
        topPages: (topRows as any[]).map((r) => ({
          path: r.path,
          views: r.views || 0,
          visitors: r.visitors || 0,
        })),
      }
    }
  } catch (err) {
    console.warn("Neon analytics query fallback to local:", err)
  }

  // Fallback: compute from local JSON
  const records = await readLocalAnalytics()
  const uniqueAll = new Set(records.map((r) => r.visitorId))
  const todayRecords = records.filter((r) => r.dateKey === todayKey)
  const uniqueToday = new Set(todayRecords.map((r) => r.visitorId))

  const pageMap = new Map<string, { views: number; visitors: Set<string> }>()
  for (const r of records) {
    const entry = pageMap.get(r.path) || { views: 0, visitors: new Set<string>() }
    entry.views += 1
    entry.visitors.add(r.visitorId)
    pageMap.set(r.path, entry)
  }

  const topPages = Array.from(pageMap.entries())
    .map(([p, info]) => ({ path: p, views: info.views, visitors: info.visitors.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6)

  const last7Days = daysMeta.map((d) => {
    const dayRecs = records.filter((r) => r.dateKey === d.date)
    return {
      date: d.date,
      label: d.label,
      views: dayRecs.length,
      visitors: new Set(dayRecs.map((r) => r.visitorId)).size,
    }
  })

  return {
    totalViews: records.length,
    uniqueVisitors: uniqueAll.size,
    todayViews: todayRecords.length,
    todayVisitors: uniqueToday.size,
    last7Days,
    topPages,
  }
}

