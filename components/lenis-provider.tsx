"use client"

import { useEffect, type ReactNode } from "react"
import Lenis from "lenis"

export function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1, // Gold standard Studio Freight interpolation (instan responsif & sangat mulus)
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      syncTouch: false, // Scroll sentuh mobile tetap native & 120Hz responsif
    })

    if (typeof window !== "undefined") {
      ;(window as any).__lenis = lenis
    }

    let rafId: number
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      if (typeof window !== "undefined") {
        delete (window as any).__lenis
      }
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
