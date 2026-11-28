import { NextResponse } from "next/server"
import fs from "fs/promises"
import path from "path"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 })
    }

    // Ensure uploads folder exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    await fs.mkdir(uploadsDir, { recursive: true })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Sanitize filename
    const ext = path.extname(file.name) || ".jpg"
    const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, "_")
    const fileName = `shot_${Date.now()}_${baseName}${ext}`
    const filePath = path.join(uploadsDir, fileName)

    await fs.writeFile(filePath, buffer)

    return NextResponse.json({
      success: true,
      url: `/uploads/${fileName}`,
      fileName,
      size: file.size,
    })
  } catch (err: any) {
    console.error("Upload error:", err)
    return NextResponse.json({ error: err?.message || "Gagal mengunggah foto" }, { status: 500 })
  }
}

