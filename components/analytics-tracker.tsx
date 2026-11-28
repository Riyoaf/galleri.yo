"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

const VISITOR_KEY = "galleriyo_visitor_id"

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "anonymous"
  let id = localStorage.getItem(VISITOR_KEY)
  if (!id) {
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    localStorage.setItem(VISITOR_KEY, id)
  }
  return id
}

export function AnalyticsTracker() {
  const pathname = usePathname()
  const lastTrackedRef = useRef<{ path: string; time: number } | null>(null)

  useEffect(() => {
    if (!pathname) return
    if (
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/login")
    ) {
      return
    }

    // Prevent duplicate fires in React StrictMode within 1.5s for the same path
    const now = Date.now()
    if (
      lastTrackedRef.current &&
      lastTrackedRef.current.path === pathname &&
      now - lastTrackedRef.current.time < 1500
    ) {
      return
    }
    lastTrackedRef.current = { path: pathname, time: now }

    const visitorId = getOrCreateVisitorId()
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, visitorId }),
      keepalive: true,
    }).catch(() => {
      // Silently ignore analytics network errors
    })
  }, [pathname])

  return null
}

