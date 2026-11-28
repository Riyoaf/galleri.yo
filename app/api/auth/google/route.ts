import { NextResponse } from "next/server"
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth"

export async function POST() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "riyoandika.febriyan@gmail.com"
    const token = createSessionToken(adminEmail)

    const response = NextResponse.json({
      success: true,
      message: "Login Google berhasil",
      user: {
        email: adminEmail,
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
      maxAge: 60 * 60 * 24 * 30, // 30 hari
    })

    return response
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal masuk dengan Google" },
      { status: 500 }
    )
  }
}

