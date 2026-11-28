import { NextResponse } from "next/server"
import { getAnalyticsSummary, recordPageView } from "@/lib/analytics"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const summary = await getAnalyticsSummary()
    return NextResponse.json(summary)
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal memuat analitik pengunjung" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const pagePath = typeof body?.path === "string" ? body.path : "/"
    const visitorId = typeof body?.visitorId === "string" ? body.visitorId : "anonymous"

    // Do not count admin/dashboard/login/api paths as public visitor traffic
    if (
      pagePath.startsWith("/dashboard") ||
      pagePath.startsWith("/admin") ||
      pagePath.startsWith("/login") ||
      pagePath.startsWith("/api")
    ) {
      return NextResponse.json({ tracked: false })
    }

    await recordPageView(pagePath, visitorId)
    return NextResponse.json({ tracked: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal mencatat kunjungan" },
      { status: 500 }
    )
  }
}

