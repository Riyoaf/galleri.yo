"use client"

import React, { useRef, useState } from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"
import { IntroLogo } from "./intro-logo"
import { IntroBrandReveal } from "./intro-brand-reveal"
import { IntroImageCascade } from "./intro-image-cascade"
import { IntroGiantTitle } from "./intro-giant-title"

interface IntroAnimationProps {
  onComplete: () => void
}

export function IntroAnimation({ onComplete }: IntroAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const brandLeftRef = useRef<HTMLDivElement>(null)
  const brandRightRef = useRef<HTMLDivElement>(null)
  const brandBottomRef = useRef<HTMLDivElement>(null)
  const titleContainerRef = useRef<HTMLDivElement>(null)
  const charsRef = useRef<(HTMLSpanElement | null)[]>([])
  const cardsRef = useRef<(HTMLDivElement | null)[]>([])
  const [canSkip, setCanSkip] = useState(false)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  const handleSkip = () => {
    if (timelineRef.current) {
      timelineRef.current.progress(1)
    } else {
      onComplete()
    }
  }

  useGSAP(
    () => {
      // Allow skipping after 0.5s
      const skipTimer = setTimeout(() => setCanSkip(true), 500)

      const mm = gsap.matchMedia()
      const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[]
      const chars = charsRef.current.filter(Boolean) as HTMLSpanElement[]

      // Master Timeline
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.65,
            ease: "power2.inOut",
            onComplete,
          })
        },
      })
      timelineRef.current = tl

      // Initial States
      gsap.set(logoRef.current, { scale: 0.55, opacity: 0, filter: "blur(14px)" })
      gsap.set(brandLeftRef.current, { opacity: 0, x: -25 })
      gsap.set(brandRightRef.current, { opacity: 0, x: 25 })
      gsap.set(brandBottomRef.current, { opacity: 0, y: 15 })
      gsap.set(chars, { yPercent: 120, opacity: 0, filter: "blur(10px)" })
      gsap.set(cards, { opacity: 0, scale: 0.7, y: 0 })

      // =========================================================================
      // PHASE 01: Initial Logo Reveal (0 -> 1.2s)
      // =========================================================================
      tl.to(logoRef.current, {
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
        duration: 1.15,
        ease: "power3.out",
      })

      // =========================================================================
      // PHASE 02: Brand Metadata Reveal (1.2 -> 2.2s)
      // =========================================================================
      tl.to(
        [brandLeftRef.current, brandRightRef.current, brandBottomRef.current],
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: "power2.out",
        },
        "-=0.4"
      )

      // Fade out center logo before image cascade
      tl.to(
        logoRef.current,
        {
          opacity: 0,
          scale: 0.8,
          duration: 0.4,
          ease: "power2.in",
        },
        "+=0.2"
      )

      // =========================================================================
      // PHASE 03: Image Cascade (Vertical Strip -> Convergence into Fan Stack)
      // =========================================================================
      mm.add("(min-width: 768px)", () => {
        // Desktop / Tablet sequence:
        // 1. Expand into vertical strip cascade
        const cascadePositions = [-160, -50, 50, 160]
        cards.forEach((card, i) => {
          tl.fromTo(
            card,
            {
              opacity: 0,
              y: cascadePositions[i] * 1.4,
              scale: 0.75,
              rotation: (i % 2 === 0 ? -1 : 1) * 2,
            },
            {
              opacity: 1,
              y: cascadePositions[i],
              scale: 0.85,
              rotation: 0,
              duration: 0.75,
              ease: "power3.out",
            },
            i === 0 ? "-=0.1" : "<0.12"
          )
        })

        // 2. Pause on cascade briefly for impact
        tl.to({}, { duration: 0.35 })

        // 3. Converge & Fan out into physical card stack
        const fanConfigs = [
          { x: -32, y: 8, rot: -8.5, scale: 0.94 },
          { x: 28, y: 4, rot: 7, scale: 0.96 },
          { x: -8, y: 0, rot: -2.5, scale: 0.98 },
          { x: 0, y: 0, rot: 0, scale: 1 },
        ]

        cards.forEach((card, i) => {
          const cfg = fanConfigs[i] || { x: 0, y: 0, rot: 0, scale: 1 }
          tl.to(
            card,
            {
              x: cfg.x,
              y: cfg.y,
              rotation: cfg.rot,
              scale: cfg.scale,
              duration: 1.05,
              ease: "power4.out",
            },
            i === 0 ? "<" : "<0.08"
          )
        })
      })

      mm.add("(max-width: 767px)", () => {
        // Mobile sequence: slightly more compact
        const cascadePositions = [-90, -30, 30, 90]
        cards.forEach((card, i) => {
          tl.fromTo(
            card,
            {
              opacity: 0,
              y: cascadePositions[i] * 1.3,
              scale: 0.7,
            },
            {
              opacity: 1,
              y: cascadePositions[i],
              scale: 0.8,
              duration: 0.65,
              ease: "power3.out",
            },
            i === 0 ? "-=0.1" : "<0.1"
          )
        })

        tl.to({}, { duration: 0.25 })

        const fanConfigs = [
          { x: -16, y: 4, rot: -5, scale: 0.95 },
          { x: 14, y: 2, rot: 4, scale: 0.97 },
          { x: -4, y: 0, rot: -1.5, scale: 0.99 },
          { x: 0, y: 0, rot: 0, scale: 1 },
        ]

        cards.forEach((card, i) => {
          const cfg = fanConfigs[i] || { x: 0, y: 0, rot: 0, scale: 1 }
          tl.to(
            card,
            {
              x: cfg.x,
              y: cfg.y,
              rotation: cfg.rot,
              scale: cfg.scale,
              duration: 0.9,
              ease: "power4.out",
            },
            i === 0 ? "<" : "<0.06"
          )
        })
      })

      // =========================================================================
      // PHASE 04: Giant Editorial Title Reveal (Overlapping with the Fan)
      // =========================================================================
      tl.to(
        chars,
        {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.95,
          stagger: 0.035,
          ease: "expo.out",
        },
        "-=0.75"
      )

      // =========================================================================
      // PHASE 05: Hold moment for viewer to absorb, then transition
      // =========================================================================
      tl.to({}, { duration: 1.1 })

      // Fade out side metadata gently
      tl.to(
        [brandLeftRef.current, brandRightRef.current, brandBottomRef.current],
        {
          opacity: 0,
          y: -10,
          duration: 0.5,
          ease: "power2.in",
        },
        "-=0.4"
      )

      return () => {
        clearTimeout(skipTimer)
        mm.revert()
      }
    },
    { scope: containerRef }
  )

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] w-screen h-screen overflow-hidden bg-[#f7f6f2] select-none flex items-center justify-center pointer-events-auto"
      style={{ willChange: "opacity" }}
    >
      {/* Ambient background glows matching homepage */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[480px] bg-blue-300/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/4 left-1/4 w-[380px] h-[380px] bg-amber-300/12 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[420px] h-[420px] bg-purple-300/10 rounded-full blur-[130px]" />
      </div>

      {/* Subtle fine film grain / texture */}
      <div className="absolute inset-0 opacity-[0.025] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* PHASE 04: Giant Editorial Title (Behind Cards) */}
      <IntroGiantTitle ref={titleContainerRef} charsRef={charsRef} />

      {/* PHASE 03: The Cascade & Fanned Card Stack */}
      <IntroImageCascade cardsRef={cardsRef} />

      {/* PHASE 01: Initial Center Emblem Logo */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <IntroLogo ref={logoRef} />
      </div>

      {/* PHASE 02: Brand Metadata on Edges */}
      <IntroBrandReveal
        leftRef={brandLeftRef}
        rightRef={brandRightRef}
        bottomRef={brandBottomRef}
      />

      {/* Top Skip Button */}
      {canSkip && (
        <button
          onClick={handleSkip}
          className="absolute top-5 right-5 sm:top-7 sm:right-7 z-50 text-[11px] font-medium tracking-wider uppercase text-neutral-400 hover:text-neutral-900 transition-colors px-3 py-1.5 rounded-full bg-white/60 hover:bg-white border border-neutral-200/60 backdrop-blur-md shadow-xs pointer-events-auto cursor-pointer flex items-center gap-1.5 active:scale-95"
          aria-label="Lewati animasi pembuka"
        >
          <span>Skip</span>
          <span className="opacity-50 text-[9px]">&bull; Esc</span>
        </button>
      )}
    </div>
  )
}

