import { NextResponse } from "next/server"
import {
  createSessionToken,
  isValidAdminCredentials,
  SESSION_COOKIE_NAME,
} from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, password, rememberMe } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      )
    }

    const isValid = isValidAdminCredentials(email, password)
    if (!isValid) {
      return NextResponse.json(
        { error: "Email atau kata sandi admin tidak sesuai. Silakan periksa kembali." },
        { status: 401 }
      )
    }

    const token = createSessionToken(email)
    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 // 30 hari atau 1 hari

    const response = NextResponse.json({
      success: true,
      message: "Login berhasil",
      user: {
        email,
        name: "Riyo Andika Febriyan",
        role: "admin",
      },
    })

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    })

    return response
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    )
  }
}

