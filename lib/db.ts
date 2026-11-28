import { neon, NeonQueryFunction } from "@neondatabase/serverless"
import fs from "fs/promises"
import path from "path"
import { SiteData, SiteSettings, PortfolioItem, HeroSlide, ExperienceItem } from "./use-site-data"

const DATA_FILE_PATH = path.join(process.cwd(), "data", "site-data.json")

// Helper to get local JSON backup
export async function getLocalSiteData(): Promise<SiteData | null> {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8")
    return JSON.parse(raw) as SiteData
  } catch {
    return null
  }
}

// Helper to write local JSON backup
export async function saveLocalSiteData(data: SiteData): Promise<void> {
  try {
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(data, null, 2), "utf-8")
  } catch (err) {
    console.error("Gagal menyimpan backup lokal:", err)
  }
}

// Get Neon SQL client if DATABASE_URL is present
export function getNeonSql(): NeonQueryFunction<false, false> | null {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString || !connectionString.trim().startsWith("postgres")) {
    return null
  }
  return neon(connectionString)
}

// Check connection status
export async function checkDbConnection(): Promise<{
  connected: boolean
  provider: string
  database?: string
  error?: string
  counts?: { portfolio: number; heroSlides: number; categories: number }
}> {
  const sql = getNeonSql()
  if (!sql) {
    return {
      connected: false,
      provider: "Local Flat-File JSON",
      error: "DATABASE_URL belum diatur di file .env.local",
    }
  }

  try {
    const result = await sql`SELECT current_database() as db_name, version() as db_version`
    const dbName = result[0]?.db_name || "neondb"

    // Ensure tables exist
    await initDbTables(sql)

    // Count rows
    const pCount = await sql`SELECT count(*)::int as count FROM portfolio`
    const sCount = await sql`SELECT count(*)::int as count FROM hero_slides`
    const cCount = await sql`SELECT count(*)::int as count FROM categories`

    return {
      connected: true,
      provider: "Neon PostgreSQL",
      database: dbName,
      counts: {
        portfolio: pCount[0]?.count || 0,
        heroSlides: sCount[0]?.count || 0,
        categories: cCount[0]?.count || 0,
      },
    }
  } catch (err: any) {
    return {
      connected: false,
      provider: "Neon PostgreSQL",
      error: err?.message || "Gagal menghubungi database Neon",
    }
  }
}

let tablesInitialized = false

// Create tables if not exist
export async function initDbTables(sql: NeonQueryFunction<false, false>) {
  if (tablesInitialized) return
  try {
    // 1. Settings Table
    await sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        id VARCHAR(50) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 2. Portfolio Table
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio (
        id VARCHAR(100) PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT,
        category VARCHAR(100),
        src TEXT NOT NULL,
        description TEXT DEFAULT '',
        tags JSONB DEFAULT '[]'::jsonb,
        images JSONB DEFAULT '[]'::jsonb,
        figma_url TEXT DEFAULT '',
        github_url TEXT DEFAULT '',
        created_at VARCHAR(100),
        display_order INT DEFAULT 0
      );
    `

    await sql`ALTER TABLE portfolio ALTER COLUMN title TYPE TEXT`
    await sql`ALTER TABLE portfolio ALTER COLUMN subtitle TYPE TEXT`
    await sql`ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS description TEXT DEFAULT ''`
    await sql`ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]'::jsonb`
    await sql`ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb`
    await sql`ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS figma_url TEXT DEFAULT ''`
    await sql`ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS github_url TEXT DEFAULT ''`

    // 3. Hero Slides Table
    await sql`
      CREATE TABLE IF NOT EXISTS hero_slides (
        id VARCHAR(100) PRIMARY KEY,
        label VARCHAR(255),
        location VARCHAR(255),
        src TEXT NOT NULL,
        display_order INT DEFAULT 0
      );
    `

    // 4. Categories Table
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        name VARCHAR(100) PRIMARY KEY,
        display_order INT DEFAULT 0
      );
    `

    // 5. Experiences Table
    await sql`
      CREATE TABLE IF NOT EXISTS experiences (
        id VARCHAR(100) PRIMARY KEY,
        step VARCHAR(100),
        role VARCHAR(255) NOT NULL,
        company VARCHAR(255),
        period VARCHAR(100),
        description TEXT,
        image TEXT,
        display_order INT DEFAULT 0
      );
    `

    // 6. Uploaded Media Table (for persistent Vercel serverless image uploads)
    await sql`
      CREATE TABLE IF NOT EXISTS uploaded_media (
        id VARCHAR(180) PRIMARY KEY,
        mime_type VARCHAR(100) NOT NULL,
        data_base64 TEXT NOT NULL,
        size INT DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    tablesInitialized = true
  } catch (err: any) {
    console.warn("Neon initDbTables non-blocking warning:", err?.message || err)
  }
}

// Seed tables if empty from local site-data.json
export async function seedTablesIfEmpty(sql: NeonQueryFunction<false, false>, defaultData: SiteData) {
  try {
    const pCount = await sql`SELECT count(*)::int as count FROM portfolio`
    const hasPortfolio = (pCount[0]?.count || 0) > 0

    if (!hasPortfolio && defaultData.portfolio.length > 0) {
      // Seed portfolio
      for (let i = 0; i < defaultData.portfolio.length; i++) {
        const p = defaultData.portfolio[i]
        await sql`
          INSERT INTO portfolio (id, title, subtitle, category, src, created_at, display_order)
          VALUES (${p.id}, ${p.title}, ${p.subtitle || ""}, ${p.category || ""}, ${p.src}, ${p.createdAt || ""}, ${i})
          ON CONFLICT (id) DO NOTHING;
        `
      }
    }

    const sCount = await sql`SELECT count(*)::int as count FROM hero_slides`
    const hasSlides = (sCount[0]?.count || 0) > 0

    if (!hasSlides && defaultData.heroSlides.length > 0) {
      // Seed hero slides
      for (let i = 0; i < defaultData.heroSlides.length; i++) {
        const s = defaultData.heroSlides[i]
        await sql`
          INSERT INTO hero_slides (id, label, location, src, display_order)
          VALUES (${s.id}, ${s.label || ""}, ${s.location || ""}, ${s.src}, ${i})
          ON CONFLICT (id) DO NOTHING;
        `
      }
    }

    const cCount = await sql`SELECT count(*)::int as count FROM categories`
    const hasCategories = (cCount[0]?.count || 0) > 0

    if (!hasCategories && defaultData.categories.length > 0) {
      // Seed categories
      for (let i = 0; i < defaultData.categories.length; i++) {
        const cat = defaultData.categories[i]
        await sql`
          INSERT INTO categories (name, display_order)
          VALUES (${cat}, ${i})
          ON CONFLICT (name) DO NOTHING;
        `
      }
    }

    const expCount = await sql`SELECT count(*)::int as count FROM experiences`
    const hasExperiences = (expCount[0]?.count || 0) > 0

    if (!hasExperiences && defaultData.experiences && defaultData.experiences.length > 0) {
      // Seed experiences
      for (let i = 0; i < defaultData.experiences.length; i++) {
        const e = defaultData.experiences[i]
        await sql`
          INSERT INTO experiences (id, step, role, company, period, description, image, display_order)
          VALUES (${e.id}, ${e.step || ""}, ${e.role}, ${e.company || ""}, ${e.period || ""}, ${e.description || ""}, ${e.image || ""}, ${i})
          ON CONFLICT (id) DO NOTHING;
        `
      }
    }

    const settingsCheck = await sql`SELECT count(*)::int as count FROM site_settings WHERE id = 'main'`
    if ((settingsCheck[0]?.count || 0) === 0 && defaultData.settings) {
      await sql`
        INSERT INTO site_settings (id, data, updated_at)
        VALUES ('main', ${JSON.stringify(defaultData.settings)}, CURRENT_TIMESTAMP)
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = CURRENT_TIMESTAMP;
      `
    }
  } catch (err: any) {
    console.warn("Neon seed non-blocking warning:", err?.message || err)
  }
}

// Fetch complete site data from Neon
export async function fetchSiteDataFromNeon(): Promise<SiteData | null> {
  const sql = getNeonSql()
  if (!sql) return null

  try {
    const localData = await getLocalSiteData()

    // Query tables concurrently to eliminate sequential network round-trips
    const [settingsRow, categoriesRows, slidesRows, portfolioRows, expRows] = await Promise.all([
      sql`SELECT data FROM site_settings WHERE id = 'main' LIMIT 1`.catch(() => []),
      sql`SELECT name FROM categories ORDER BY display_order ASC`.catch(() => []),
      sql`SELECT id, label, location, src FROM hero_slides ORDER BY display_order ASC`.catch(() => []),
      sql`SELECT id, title, subtitle, category, src, description, tags, images, figma_url as "figmaUrl", github_url as "githubUrl", created_at as "createdAt" FROM portfolio ORDER BY display_order ASC`.catch(() => []),
      sql`SELECT id, step, role, company, period, description, image FROM experiences ORDER BY display_order ASC`.catch(() => []),
    ])

    const settings: SiteSettings = settingsRow[0]?.data || (localData ? localData.settings : ({} as any))
    const categories: string[] = categoriesRows.map((r: any) => r.name)
    const heroSlides: HeroSlide[] = slidesRows.map((r: any) => ({
      id: r.id,
      label: r.label,
      location: r.location,
      src: r.src,
    }))
    const portfolio: PortfolioItem[] = portfolioRows.map((r: any) => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle || "",
      category: r.category || "",
      src: r.src,
      description: r.description || "",
      tags: Array.isArray(r.tags) ? r.tags : [],
      images: Array.isArray(r.images) ? r.images : [],
      figmaUrl: r.figmaUrl || "",
      githubUrl: r.githubUrl || "",
      createdAt: r.createdAt || "",
    }))
    const experiences: ExperienceItem[] = expRows.map((r: any) => ({
      id: r.id,
      step: r.step || "",
      role: r.role || "",
      company: r.company || "",
      period: r.period || "",
      description: r.description || "",
      image: r.image || "",
    }))

    // If tables are empty or not populated, gracefully fall back to local JSON mirror
    if (!heroSlides.length && !portfolio.length && localData) {
      return localData
    }

    return {
      settings: settings || localData?.settings,
      categories: categories.length > 0 ? categories : (localData?.categories || []),
      heroSlides: heroSlides.length > 0 ? heroSlides : (localData?.heroSlides || []),
      portfolio: portfolio.length > 0 ? portfolio : (localData?.portfolio || []),
      experiences: experiences.length > 0 ? experiences : (localData?.experiences || []),
    }
  } catch (err: any) {
    console.warn("Neon DB query fallback to local mirror:", err?.message || err)
    return null
  }
}

// Save complete site data to Neon
export async function saveSiteDataToNeon(data: SiteData): Promise<boolean> {
  const sql = getNeonSql()
  if (!sql) return false

  try {
    await initDbTables(sql)

    // 1. Update site_settings
    await sql`
      INSERT INTO site_settings (id, data, updated_at)
      VALUES ('main', ${JSON.stringify(data.settings)}, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = CURRENT_TIMESTAMP;
    `

    // 2. Synchronize categories
    await sql`DELETE FROM categories`
    for (let i = 0; i < data.categories.length; i++) {
      await sql`
        INSERT INTO categories (name, display_order)
        VALUES (${data.categories[i]}, ${i})
        ON CONFLICT (name) DO NOTHING;
      `
    }

    // 3. Synchronize hero_slides
    await sql`DELETE FROM hero_slides`
    for (let i = 0; i < data.heroSlides.length; i++) {
      const s = data.heroSlides[i]
      await sql`
        INSERT INTO hero_slides (id, label, location, src, display_order)
        VALUES (${s.id}, ${s.label || ""}, ${s.location || ""}, ${s.src}, ${i})
        ON CONFLICT (id) DO UPDATE SET label = EXCLUDED.label, location = EXCLUDED.location, src = EXCLUDED.src, display_order = EXCLUDED.display_order;
      `
    }

    // 4. Synchronize portfolio
    await sql`DELETE FROM portfolio`
    for (let i = 0; i < data.portfolio.length; i++) {
      const p = data.portfolio[i]
      await sql`
        INSERT INTO portfolio (id, title, subtitle, category, src, description, tags, images, figma_url, github_url, created_at, display_order)
        VALUES (${p.id}, ${p.title || ""}, ${p.subtitle || ""}, ${p.category || ""}, ${p.src || ""}, ${p.description || ""}, ${JSON.stringify(p.tags || [])}::jsonb, ${JSON.stringify(p.images || [])}::jsonb, ${p.figmaUrl || ""}, ${p.githubUrl || ""}, ${p.createdAt || ""}, ${i})
        ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, category = EXCLUDED.category, src = EXCLUDED.src, description = EXCLUDED.description, tags = EXCLUDED.tags, images = EXCLUDED.images, figma_url = EXCLUDED.figma_url, github_url = EXCLUDED.github_url, created_at = EXCLUDED.created_at, display_order = EXCLUDED.display_order;
      `
    }

    // 5. Synchronize experiences
    if (data.experiences) {
      await sql`DELETE FROM experiences`
      for (let i = 0; i < data.experiences.length; i++) {
        const e = data.experiences[i]
        await sql`
          INSERT INTO experiences (id, step, role, company, period, description, image, display_order)
          VALUES (${e.id}, ${e.step || ""}, ${e.role}, ${e.company || ""}, ${e.period || ""}, ${e.description || ""}, ${e.image || ""}, ${i})
          ON CONFLICT (id) DO UPDATE SET step = EXCLUDED.step, role = EXCLUDED.role, company = EXCLUDED.company, period = EXCLUDED.period, description = EXCLUDED.description, image = EXCLUDED.image, display_order = EXCLUDED.display_order;
        `
      }
    }

    return true
  } catch (err) {
    console.error("Neon DB save error:", err)
    return false
  }
}

/**
 * Fetch live site data preferring Neon PostgreSQL (for Vercel serverless),
 * falling back to local JSON mirror when Neon is unavailable.
 */
export async function getInitialSiteData(): Promise<SiteData | null> {
  if (getNeonSql()) {
    try {
      const neonData = await fetchSiteDataFromNeon()
      if (neonData) return neonData
    } catch {
      // Graceful fallback to local mirror
    }
  }
  return getLocalSiteData()
}

export async function saveMediaToNeon(
  id: string,
  mimeType: string,
  base64Data: string,
  size: number
): Promise<boolean> {
  const sql = getNeonSql()
  if (!sql) return false
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS uploaded_media (
        id VARCHAR(180) PRIMARY KEY,
        mime_type VARCHAR(100) NOT NULL,
        data_base64 TEXT NOT NULL,
        size INT DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    await sql`
      INSERT INTO uploaded_media (id, mime_type, data_base64, size)
      VALUES (${id}, ${mimeType}, ${base64Data}, ${size})
      ON CONFLICT (id) DO UPDATE SET mime_type = EXCLUDED.mime_type, data_base64 = EXCLUDED.data_base64, size = EXCLUDED.size;
    `
    return true
  } catch (err) {
    console.error("Neon media save error:", err)
    return false
  }
}

export async function getMediaFromNeon(
  id: string
): Promise<{ mimeType: string; dataBase64: string } | null> {
  const sql = getNeonSql()
  if (!sql) return null
  try {
    const rows = await sql`SELECT mime_type, data_base64 FROM uploaded_media WHERE id = ${id} LIMIT 1`
    const row = rows[0] as { mime_type: string; data_base64: string } | undefined
    if (!row) return null
    return { mimeType: row.mime_type, dataBase64: row.data_base64 }
  } catch {
    return null
  }
}

