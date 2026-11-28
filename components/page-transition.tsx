"use client"

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react"
import { useRouter, usePathname } from "next/navigation"
import { gsap } from "gsap"

interface PageTransitionContextType {
  navigate: (href: string) => void
  isTransitioning: boolean
}

const PageTransitionContext = createContext<PageTransitionContextType>({
  navigate: () => {},
  isTransitioning: false,
})

export const usePageTransition = () => useContext(PageTransitionContext)

/**
 * Halden-Style Asymmetric Diagonal Cut Page Transition
 * Analyzed directly from https://vault.hyperiux.com/template-demo/halden/
 *
 * Mechanics:
 * 1. Leave: Clones current <main> into an overlay container, applies recoil animation:
 *    translateY(-14vh), rotate(-2.5deg), scale(1.06), opacity 0.7 against a dark background.
 * 2. Arrive: Clips the overlay from bottom to top using an asymmetrical polygon:
 *    clipPath = polygon(0px 0px, 100% 0px, 100% ${right + y}px, 0px ${left + y}px)
 *    where `left` and `right` animate at different initial offsets and staggered delays,
 *    creating a dramatic dynamic diagonal peel revealing the new page beneath.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()

  const overlayRef = useRef<HTMLDivElement>(null)
  const snapshotRef = useRef<HTMLDivElement>(null)
  const isTransitioningRef = useRef(false)
  const targetHrefRef = useRef<string | null>(null)
  const safetyTimerRef = useRef<NodeJS.Timeout | null>(null)
  const currentPathRef = useRef(pathname)
  const isFirstMountRef = useRef(true)

  // Recoil transform calculator matching Halden: y(e)
  const getRecoilTransform = useCallback((e: number) => {
    const h = typeof window !== "undefined" ? window.innerHeight : 800
    return {
      transform: `translate3d(0px, ${-0.14 * h * e}px, 0px) rotate(${-2.5 * e}deg) scale(${1 + 0.06 * e})`,
      opacity: String(1 - 0.3 * e),
    }
  }, [])

  // Arrive animation execution (when route change completes)
  const runArriveAnimation = useCallback(() => {
    const overlay = overlayRef.current
    const snapshot = snapshotRef.current
    const newMain = document.querySelector("main") as HTMLElement | null

    if (!overlay || !snapshot || !isTransitioningRef.current) return

    // Clear safety fallback
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current)

    // Reset scroll position immediately on arrive
    if (typeof window !== "undefined") {
      const lenis = (window as any).__lenis
      if (lenis && typeof lenis.scrollTo === "function") {
        lenis.scrollTo(0, { immediate: true, force: true })
      }
      window.scrollTo(0, 0)
      if (lenis && typeof lenis.start === "function") {
        lenis.start()
      }
    }

    const u = window.innerHeight
    // Halden asymmetric diagonal offsets
    const m = {
      left: 1.05 * u,
      right: 1.4 * u,
      y: 0.12 * u,
    }

    const updateClip = () => {
      if (newMain) {
        newMain.style.transform = `translate3d(0px, ${m.y}px, 0px)`
      }
      if (overlay) {
        overlay.style.clipPath = `polygon(0px 0px, 100% 0px, 100% ${m.right + m.y}px, 0px ${m.left + m.y}px)`
      }
    }

    // Set initial frame before animation
    updateClip()

    // Old page snapshot finishes its recoil and opacity drop
    const currentStyle = getComputedStyle(snapshot)
    snapshot.getAnimations().forEach((anim) => anim.cancel())
    snapshot.animate(
      [
        {
          transform: currentStyle.transform,
          opacity: currentStyle.opacity,
        },
        getRecoilTransform(1),
      ],
      {
        duration: 1000,
        easing: "cubic-bezier(0.3, 1, 0.7, 1)",
        fill: "forwards",
      }
    )

    // GSAP Timeline lifts the bottom edge from bottom to top with asymmetric angle
    const w = { duration: 0.9, ease: "power3.inOut" }
    const g = { duration: 1.0, ease: "power3.out" }

    gsap
      .timeline({
        onUpdate: updateClip,
        onComplete: () => {
          if (newMain) {
            newMain.style.transform = ""
          }
          if (overlay) {
            overlay.style.clipPath = ""
            overlay.style.display = "none"
          }
          if (snapshot) {
            snapshot.getAnimations().forEach((anim) => anim.cancel())
            snapshot.replaceChildren()
          }
          isTransitioningRef.current = false
          targetHrefRef.current = null
        },
      })
      .to(m, { left: 0, ...w }, 0)
      .to(m, { right: 0, ...w }, 0.1)
      .to(m, { y: 0, ...g }, 0)
  }, [getRecoilTransform])

  // Trigger page transition to a new path
  const navigate = useCallback(
    (href: string) => {
      if (href === pathname || isTransitioningRef.current) return

      const mainEl = document.querySelector("main")
      const overlay = overlayRef.current
      const snapshot = snapshotRef.current

      if (!overlay || !snapshot || !mainEl) {
        router.push(href)
        return
      }

      isTransitioningRef.current = true
      targetHrefRef.current = href

      // Stop smooth scroll temporarily during transition
      if (typeof window !== "undefined") {
        const lenis = (window as any).__lenis
        if (lenis && typeof lenis.stop === "function") {
          lenis.stop()
        }
      }

      // Clone current <main> into the snapshot container
      snapshot.replaceChildren()
      const rect = mainEl.getBoundingClientRect()
      const clone = mainEl.cloneNode(true) as HTMLElement
      clone.removeAttribute("id")
      clone.setAttribute("aria-hidden", "true")

      // Preserve exact scroll position and layout
      Object.assign(clone.style, {
        position: "absolute",
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        margin: "0",
        pointerEvents: "none",
      })

      // Fix any canvas elements by drawing contents
      const originalCanvases = Array.from(mainEl.querySelectorAll("canvas"))
      const cloneCanvases = Array.from(clone.querySelectorAll("canvas"))
      originalCanvases.forEach((orig, idx) => {
        const target = cloneCanvases[idx]
        if (target) {
          try {
            target.getContext("2d")?.drawImage(orig, 0, 0)
          } catch {
            // ignore
          }
        }
      })

      snapshot.appendChild(clone)

      // Make overlay visible covering full screen initially
      overlay.style.display = "block"
      overlay.style.clipPath = "none"

      // Trigger initial recoil animation (0% -> 25%)
      snapshot.style.transformOrigin = "50% 100%"
      snapshot.animate(
        [getRecoilTransform(0), getRecoilTransform(0.25)],
        {
          duration: 600,
          easing: "cubic-bezier(0.5, 1, 0.9, 1)",
          fill: "forwards",
        }
      )

      // Perform Next.js route change
      router.push(href)

      // Safety timeout in case route change stalls
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current)
      safetyTimerRef.current = setTimeout(() => {
        if (isTransitioningRef.current) {
          runArriveAnimation()
        }
      }, 1500)
    },
    [pathname, router, getRecoilTransform, runArriveAnimation]
  )

  // Listen to pathname changes
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false
      currentPathRef.current = pathname
      return
    }

    if (pathname !== currentPathRef.current) {
      currentPathRef.current = pathname

      if (isTransitioningRef.current) {
        // Wait for next RAF to let Next.js render the new DOM
        const rafId = requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            runArriveAnimation()
          })
        })
        return () => cancelAnimationFrame(rafId)
      } else {
        // Direct browser Back/Forward: reset scroll position
        if (typeof window !== "undefined") {
          const lenis = (window as any).__lenis
          if (lenis && typeof lenis.scrollTo === "function") {
            lenis.scrollTo(0, { immediate: true, force: true })
          }
          window.scrollTo(0, 0)
        }
      }
    }
  }, [pathname, runArriveAnimation])

  // Global anchor click interceptor matching Halden behavior
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        isTransitioningRef.current
      ) {
        return
      }

      const anchor = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null
      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition")
      ) {
        return
      }

      try {
        const url = new URL(anchor.href, window.location.href)
        if (url.origin !== window.location.origin) return
        if (url.pathname === window.location.pathname && url.search === window.location.search) {
          return
        }

        e.preventDefault()
        navigate(url.pathname + url.search + url.hash)
      } catch {
        // ignore invalid urls
      }
    }

    document.addEventListener("click", handleGlobalClick, true)
    return () => document.removeEventListener("click", handleGlobalClick, true)
  }, [navigate])

  return (
    <PageTransitionContext.Provider
      value={{
        navigate,
        isTransitioning: isTransitioningRef.current,
      }}
    >
      {children}

      {/* ── Halden Diagonal Clip-Path Transition Overlay ── */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[99990] hidden overflow-hidden bg-neutral-950"
      >
        {/* Snapshot of the previous page with subtle paper background and transform recoil */}
        <div
          ref={snapshotRef}
          className="absolute inset-0 origin-center overflow-hidden bg-[#f7f6f2] will-change-transform"
        />
      </div>
    </PageTransitionContext.Provider>
  )
}

/**
 * Inner Page Content wrapper providing clean layout structure
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="w-full">{children}</div>
}
