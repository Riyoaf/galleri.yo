import { NextResponse } from "next/server"
import { checkDbConnection, getNeonSql } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const status = await checkDbConnection()
    return NextResponse.json(status)
  } catch (err: any) {
    return NextResponse.json(
      {
        connected: false,
        provider: "Neon PostgreSQL",
        error: err?.message || "Kesalahan saat memeriksa koneksi database",
      },
      { status: 500 }
    )
  }
}

export async function POST() {
  try {
    const status = await checkDbConnection()
    return NextResponse.json({
      success: status.connected,
      ...status,
    })
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Gagal menguji koneksi Neon",
      },
      { status: 500 }
    )
  }
}

