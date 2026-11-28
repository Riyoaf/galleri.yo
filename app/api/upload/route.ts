import { NextResponse } from "next/server"
import fs from "fs/promises"
import path from "path"
import { getNeonSql, saveMediaToNeon } from "@/lib/db"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Sanitize filename
    const ext = path.extname(file.name) || ".jpg"
    const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, "_")
    const fileName = `shot_${Date.now()}_${baseName}${ext}`.slice(0, 170)

    // 1. If Neon PostgreSQL is configured, store image in database (persists on Vercel serverless)
    if (getNeonSql()) {
      const saved = await saveMediaToNeon(
        fileName,
        file.type || "image/jpeg",
        buffer.toString("base64"),
        file.size
      )
      if (saved) {
        return NextResponse.json({
          success: true,
          url: `/api/media/${fileName}`,
          fileName,
          size: file.size,
          storage: "neon_postgresql",
        })
      }
    }

    // 2. Fallback to local disk (offline local development without Neon)
    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    await fs.mkdir(uploadsDir, { recursive: true })
    const filePath = path.join(uploadsDir, fileName)
    await fs.writeFile(filePath, buffer)

    return NextResponse.json({
      success: true,
      url: `/uploads/${fileName}`,
      fileName,
      size: file.size,
      storage: "local_fs",
    })
  } catch (err: any) {
    console.error("Upload error:", err)
    return NextResponse.json({ error: err?.message || "Gagal mengunggah foto" }, { status: 500 })
  }
}
