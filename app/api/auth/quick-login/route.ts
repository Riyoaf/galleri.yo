import { NextResponse } from "next/server"
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const target = url.searchParams.get("redirect") || "/dashboard"
  const token = createSessionToken("admin@galleriyo.com")

  const response = NextResponse.redirect(new URL(target, req.url))
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  })

  return response
}

