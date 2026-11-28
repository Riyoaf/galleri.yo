"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/**
 * Concentric Target / Aperture Lens Cursor
 * 
 * Features:
 * - Default state: Concentric circle icon (outer 26px ring with 1.5px border + 4.5px center dot)
 *   Matching reference screenshot media_1795430546782_2c7374f2.png
 * - Navbar logic: When hovering over navbar (<header>, <nav>, [data-navbar]), the cursor
 *   DOES NOT change into the contrast circle; it remains as the refined concentric icon.
 * - Text hover state (outside navbar): Smoothly expands into a 76px solid contrast lens
 *   with `mix-blend-mode: difference`, inverting text and background beneath it.
 * - Hardware-accelerated fluid lerp tracking at 60-120fps.
 * - Tactile spring compression on mousedown (mechanical shutter feel).
 */
export function CustomCursor() {
  const pathname = usePathname()
  const isDashboard =
    pathname?.startsWith("/dashboard") || pathname?.startsWith("/admin")

  const cursorRef = useRef<HTMLDivElement>(null)
  const outerRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.classList.toggle("custom-cursor", !isDashboard)
    }
    if (isDashboard) return

    // Only run on desktop devices with fine pointer (mouse/trackpad)
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return
    }

    const cursor = cursorRef.current
    const outer = outerRef.current
    const dot = dotRef.current
    if (!cursor || !outer || !dot) return

    let mouseX = -200
    let mouseY = -200
    let currentX = -200
    let currentY = -200
    let isVisible = false
    let isTextHover = false
    let isPressed = false
    let rafId: number

    const updateCursorVisuals = () => {
      if (isTextHover) {
        // Expanded solid contrast circular lens over text
        outer.style.width = "76px"
        outer.style.height = "76px"
        outer.style.borderWidth = "0px"
        outer.style.backgroundColor = "#ffffff"
        outer.style.transform = `translate(-50%, -50%) scale(${isPressed ? 0.88 : 1})`

        // Center dot fades out seamlessly into the solid lens
        dot.style.opacity = "0"
        dot.style.transform = "scale(0)"
      } else {
        // Concentric Circle Icon (matching reference screenshot)
        outer.style.width = "26px"
        outer.style.height = "26px"
        outer.style.borderWidth = "1.5px"
        outer.style.borderColor = "#ffffff"
        outer.style.backgroundColor = "transparent"
        outer.style.transform = `translate(-50%, -50%) scale(${isPressed ? 0.82 : 1})`

        // Center dot visible in the middle of the ring
        dot.style.opacity = "1"
        dot.style.transform = "scale(1)"
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY

      if (!isVisible) {
        isVisible = true
        cursor.style.opacity = "1"
      }

      const target = e.target as HTMLElement | null
      if (target) {
        // 1. Exclude navbar (per user requirement)
        const isOverNavbar = Boolean(
          target.closest("header, nav, [data-navbar], [role='navigation']")
        )

        // 2. Exclude dropdown option choices and dropdown selectors ("bagian pilihan-pilihan saja")
        const isOptionChoice = Boolean(
          target.closest(
            '[role="option"], [role="menuitem"], [role="listbox"], [role="menu"], select, option, [data-dropdown], [data-no-contrast], [aria-haspopup="listbox"], [aria-haspopup="menu"], [data-dropdown-menu], .dropdown-menu'
          )
        )

        const isExcluded = isOverNavbar || isOptionChoice

        // 3. Text and interactive element detection for the cursor animation
        const textTarget = target.closest(
          "h1, h2, h3, h4, h5, h6, p, a, button, label, li, blockquote, strong, em, b, i, [data-cursor-text], [data-cursor='text']"
        ) as HTMLElement | null

        const isSpanWithText =
          target.tagName === "SPAN" &&
          Boolean(target.textContent && target.textContent.trim().length > 0) &&
          !target.classList.contains("sr-only")

        const hasTextContent =
          (textTarget && Boolean(textTarget.textContent && textTarget.textContent.trim().length > 0)) ||
          isSpanWithText

        const tagName = textTarget?.tagName?.toLowerCase()
        const isNotContainer =
          tagName !== "body" && tagName !== "html" && tagName !== "main" && tagName !== "section"

        // Trigger animation everywhere EXCEPT navbar and dropdown option choices
        const nextIsTextHover = Boolean(hasTextContent && isNotContainer && !isExcluded)

        if (nextIsTextHover !== isTextHover) {
          isTextHover = nextIsTextHover
          updateCursorVisuals()
        }
      }
    }

    const onMouseDown = () => {
      isPressed = true
      updateCursorVisuals()
    }

    const onMouseUp = () => {
      isPressed = false
      updateCursorVisuals()
    }

    const onMouseLeave = () => {
      isVisible = false
      cursor.style.opacity = "0"
    }

    const onMouseEnter = () => {
      isVisible = true
      cursor.style.opacity = "1"
    }

    const loop = () => {
      // Fluid smooth hardware-accelerated lerp
      currentX += (mouseX - currentX) * 0.32
      currentY += (mouseY - currentY) * 0.32

      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true })
    window.addEventListener("mousedown", onMouseDown)
    window.addEventListener("mouseup", onMouseUp)
    document.addEventListener("mouseleave", onMouseLeave)
    document.addEventListener("mouseenter", onMouseEnter)

    updateCursorVisuals()
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("mousedown", onMouseDown)
      window.removeEventListener("mouseup", onMouseUp)
      document.removeEventListener("mouseleave", onMouseLeave)
      document.removeEventListener("mouseenter", onMouseEnter)
    }
  }, [isDashboard])

  if (isDashboard) {
    return null
  }

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[999999] hidden md:block will-change-transform opacity-0 transition-opacity duration-200"
      style={{
        transform: "translate3d(-200px, -200px, 0)",
        mixBlendMode: "difference",
      }}
    >
      {/* Outer Morphing Concentric Ring */}
      <div
        ref={outerRef}
        className="rounded-full will-change-[width,height,transform,background-color,border-color] transition-[width,height,transform,background-color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center border-solid"
        style={{
          width: "26px",
          height: "26px",
          borderWidth: "1.5px",
          borderColor: "#ffffff",
          backgroundColor: "transparent",
          transform: "translate(-50%, -50%)",
        }}
      >
        {/* Center Target Dot */}
        <div
          ref={dotRef}
          className="rounded-full bg-white will-change-[opacity,transform] transition-[opacity,transform] duration-200 ease-out"
          style={{
            width: "4.5px",
            height: "4.5px",
            opacity: 1,
            transform: "scale(1)",
          }}
        />
      </div>
    </div>
  )
}
