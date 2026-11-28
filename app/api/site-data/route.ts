import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import {
  fetchSiteDataFromNeon,
  saveSiteDataToNeon,
  getLocalSiteData,
  saveLocalSiteData,
  getNeonSql,
} from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    // 1. Try fetching from Neon PostgreSQL first if configured
    if (getNeonSql()) {
      const neonData = await fetchSiteDataFromNeon()
      if (neonData) {
        return NextResponse.json({
          ...neonData,
          _source: "neon_postgresql",
        })
      }
    }

    // 2. Fallback to local flat-file JSON
    const localData = await getLocalSiteData()
    if (!localData) {
      return NextResponse.json({ error: "Failed to load data" }, { status: 500 })
    }

    return NextResponse.json({
      ...localData,
      _source: "local_json",
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to load data" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // 1. Always keep local mirror updated
    await saveLocalSiteData(body)

    // 2. If Neon PostgreSQL is configured, persist to database
    let neonSaved = false
    if (getNeonSql()) {
      neonSaved = await saveSiteDataToNeon(body)
      if (!neonSaved) {
        return NextResponse.json(
          { error: "Gagal menyimpan data ke Neon PostgreSQL" },
          { status: 500 }
        )
      }
    }

    // 3. Revalidate all App Router pages so changes appear immediately without manual refresh
    revalidatePath("/", "layout")

    return NextResponse.json({
      success: true,
      neonSaved,
      source: neonSaved ? "neon_postgresql" : "local_json",
      data: body,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save data" }, { status: 500 })
  }
}
