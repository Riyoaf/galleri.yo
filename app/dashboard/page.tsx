import { Metadata } from "next"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Dashboard Manajemen Sistem – galleri.yo",
  description: "Panel administrasi untuk mengelola foto portofolio, hero slides, dan link direct sosial media galleri.yo.",
}

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) {
    redirect("/login")
  }

  const session = verifySessionToken(token)
  if (!session) {
    redirect("/login")
  }

  return <DashboardLayout />
}
