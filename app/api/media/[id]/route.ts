import { NextResponse } from "next/server"
import { getMediaFromNeon } from "@/lib/db"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Media ID required" }, { status: 400 })
  }

  const media = await getMediaFromNeon(id)
  if (!media) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 })
  }

  const buffer = Buffer.from(media.dataBase64, "base64")
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": media.mimeType || "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}

