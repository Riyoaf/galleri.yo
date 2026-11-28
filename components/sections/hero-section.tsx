"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"
import { ArrowUpRight, Camera, Sparkles, User, Layers } from "lucide-react"
import { LiquidGlassNavbar } from "@/components/navbar/liquid-glass-navbar"
import { usePageTransition } from "@/components/page-transition"

// ─── DATA ────────────────────────────────────────────────────────────────────

const HERO_CARDS = [
  {
    id: "portfolio",
    src: "/hero-graduation.jpg",
    alt: "Portofolio Wisuda",
    badge: "Portofolio",
    title: "Galeri Wisuda",
    subtitle: "Dokumentasi Momen Akademik",
    route: "/portfolio",
    icon: Camera,
  },
  {
    id: "editorial",
    src: "/uploads/shot_1793986337763_edit_kris_1.jpg",
    alt: "Sudirman Editorial",
    badge: "Editorial",
    title: "Sudirman Series",
    subtitle: "Fotografi & Kurasi Warna",
    route: "/portfolio",
    icon: Layers,
  },
  {
    id: "profile",
    src: "/hero-profile.jpg",
    alt: "Riyo Andika Febriyan",
    badge: "Kreator",
    title: "Riyo Andika F.",
    subtitle: "Visual Creator & Developer",
    route: "/profile",
    icon: User,
  },
  {
    id: "celebration",
    src: "/uploads/shot_1793986632353_DITA_clear7.jpg",
    alt: "Family Moment",
    badge: "Dokumentasi",
    title: "Family Moment",
    subtitle: "Cerita Visual yang Bermakna",
    route: "/portfolio",
    icon: Sparkles,
  },
]

// Final fanned-stack coordinates (matches Halden reference)
const FAN_CONFIGS = [
  { rotation: 0,   x: 0,    y: 0    }, // top card — straight
  { rotation: -6,  x: -2.2, y: -1.2 }, // card 2 — tilted left
  { rotation:  5,  x:  2.4, y: -2.0 }, // card 3 — tilted right
  { rotation: -2,  x:  0.6, y: -3.2 }, // card 4 (back) — subtle tilt
]

// Wordmark split-letters for the headline reveal (WITHOUT the ® icon)
const WORDMARK = [
  { char: "g",  key: "g"   },
  { char: "a",  key: "a"   },
  { char: "l",  key: "l1"  },
  { char: "l",  key: "l2"  },
  { char: "e",  key: "e"   },
  { char: "r",  key: "r"   },
  { char: "i",  key: "i"   },
  { char: ".", key: "dot"  },
  { char: "y",  key: "y"   },
  { char: "o",  key: "o"   },
]

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function HeroSection() {
  const router   = useRouter()
  const { navigate } = usePageTransition()
  const rootRef  = useRef<HTMLDivElement>(null)
  const glowRef  = useRef<HTMLDivElement>(null)

  /* ---------- Intro overlay UI refs (text & backdrop) ---------- */
  const overlayRef      = useRef<HTMLDivElement>(null)
  const leftWord1Ref    = useRef<HTMLSpanElement>(null)
  const leftWord2Ref    = useRef<HTMLSpanElement>(null)
  const rightLabelRef   = useRef<HTMLSpanElement>(null)
  const subtitleRef     = useRef<HTMLParagraphElement>(null)

  /* ---------- Hero section refs ---------- */
  const navbarRef       = useRef<HTMLDivElement>(null)
  const heroLeftRef     = useRef<HTMLDivElement>(null)
  const charsRef        = useRef<(HTMLSpanElement | null)[]>([])
  const footerRef       = useRef<HTMLDivElement>(null)

  /* ---------- Fan-stack cards refs (The SINGLE continuous card set) ---------- */
  const stackWrapRef    = useRef<HTMLDivElement>(null)
  const stackRef        = useRef<HTMLDivElement>(null)
  const cardsRef        = useRef<(HTMLDivElement | null)[]>([])

  /* ---------- Interactive state ---------- */
  const [cardOrder, setCardOrder]   = useState([0, 1, 2, 3])
  const cardOrderRef                = useRef([0, 1, 2, 3])
  const [isHovered, setIsHovered]   = useState(false)
  const isHoveredRef                = useRef(false)
  const [introDone, setIntroDone]   = useState(false)
  const shuffleTimer                = useRef<NodeJS.Timeout | null>(null)
  const tlRef                       = useRef<gsap.core.Timeline | null>(null)

  /* ── sync refs ── */
  useEffect(() => { cardOrderRef.current = cardOrder }, [cardOrder])
  useEffect(() => { isHoveredRef.current = isHovered }, [isHovered])

  /* ── mouse parallax WITHOUT React state re-renders (direct GPU tween) ── */
  const onMouseMove = (e: React.MouseEvent) => {
    if (!glowRef.current) return
    const x = (e.clientX / window.innerWidth  - 0.5) * 26
    const y = (e.clientY / window.innerHeight - 0.5) * 26
    gsap.to(glowRef.current, {
      x,
      y,
      duration: 1.0,
      ease: "power2.out",
      overwrite: "auto",
    })
  }

  /* ── fan position updater ── */
  const applyFan = useCallback((dur = 0.65) => {
    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[]
    if (!cards.length) return
    const vw = window.innerWidth / 100
    const isLg = window.innerWidth >= 1024
    const isMd = window.innerWidth >= 640
    const targetStackY = isLg ? 54 : isMd ? 46 : 38
    const s = isHoveredRef.current ? 1.5 : 1

    cardOrderRef.current.forEach((ci, si) => {
      const c = FAN_CONFIGS[si] ?? FAN_CONFIGS[0]
      gsap.to(cards[ci], {
        rotation: c.rotation * s,
        x:        c.x * vw * s,
        y:        targetStackY + c.y * vw * s,
        scale:    si === 0 ? 1 : 0.98 - si * 0.02,
        zIndex:   HERO_CARDS.length - si,
        duration: dur,
        ease:     "expo.out",
        overwrite: "auto",
      })
    })
  }, [])

  /* ── card shuffle (relaxed, smooth, floaty) ── */
  const shuffle = useCallback(() => {
    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[]
    if (!cards.length) return
    const [top, ...rest] = cardOrderRef.current
    const vw = window.innerWidth / 100
    const isLg = window.innerWidth >= 1024
    const isMd = window.innerWidth >= 640
    const targetStackY = isLg ? 54 : isMd ? 46 : 38

    // 1. Top card slides down gently and tilts
    gsap.timeline()
      .to(cards[top], {
        y:        `+=${Math.min(window.innerHeight * 0.14, 110)}`,
        rotation: 7,
        scale:    0.93,
        opacity:  0.75,
        duration: 0.50,
        ease:     "power2.inOut",
      })
      .add(() => {
        const next = [...rest, top]
        cardOrderRef.current = next
        setCardOrder(next)

        // 2. Settle all cards into their new fan positions
        next.forEach((ci, si) => {
          const c = FAN_CONFIGS[si] ?? FAN_CONFIGS[0]
          const s = isHoveredRef.current ? 1.5 : 1
          gsap.to(cards[ci], {
            rotation: c.rotation * s,
            x:        c.x * vw * s,
            y:        targetStackY + c.y * vw * s,
            scale:    si === 0 ? 1 : 0.98 - si * 0.02,
            opacity:  1,
            zIndex:   HERO_CARDS.length - si,
            duration: 0.95,
            ease:     "expo.out",
            overwrite: "auto",
          })
        })
      })
  }, [])

  /* ── card navigate ── */
  const goTo = (route: string, e: React.MouseEvent) => {
    e.stopPropagation()
    navigate(route)
  }

  /* ─────────────────────────────────────────────────────────────────────────
     MASTER GSAP ANIMATION (Slower, Airier, Cinematic Luxury Easing)
     ───────────────────────────────────────────────────────────────────────── */
  useGSAP(
    () => {
      const overlay    = overlayRef.current
      const leftWord1  = leftWord1Ref.current
      const leftWord2  = leftWord2Ref.current
      const rightLabel = rightLabelRef.current
      const subtitle   = subtitleRef.current
      const cards      = cardsRef.current.filter(Boolean) as HTMLDivElement[]
      const chars      = charsRef.current.filter(Boolean) as HTMLSpanElement[]

      if (!overlay || cards.length < 4 || !chars.length) return

      /* ── prefers-reduced-motion shortcut ── */
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(overlay, { display: "none" })
        gsap.set(cards,   { opacity: 1, scale: 1 })
        gsap.set(chars,   { yPercent: 0, opacity: 1, filter: "blur(0px)" })
        const targetY = window.innerWidth >= 1024 ? 54 : window.innerWidth >= 640 ? 46 : 38
        cards.forEach((c, i) => {
          const cfg = FAN_CONFIGS[i] ?? FAN_CONFIGS[0]
          gsap.set(c, {
            x: cfg.x * (window.innerWidth / 100),
            y: targetY + cfg.y * (window.innerWidth / 100),
            rotation: cfg.rotation,
            scale: i === 0 ? 1 : 0.98 - i * 0.02,
          })
        })
        gsap.set([navbarRef.current, heroLeftRef.current, footerRef.current].filter(Boolean), { opacity: 1, y: 0 })
        gsap.set(".card-content", { opacity: 1 })
        setIntroDone(true)
        return
      }

      /* ━━━━━━━━━━━━━━━━ RESPONSIVE SIZES ━━━━━━━━━━━━━━━━ */
      const isLg    = window.innerWidth >= 1024
      const isMd    = window.innerWidth >= 640
      const isSm    = window.innerHeight < 700

      // Vertical column offsets for Stage 3
      const colStep = isSm ? 66 : isLg ? 112 : isMd ? 92 : 76
      const colY    = [
        -1.5 * colStep, // card 0 (top)
        -0.5 * colStep, // card 1
        +0.5 * colStep, // card 2
        +1.5 * colStep, // card 3 (bottom)
      ]
      const colScale = isSm ? 0.18 : isLg ? 0.22 : isMd ? 0.21 : 0.19

      // Stepped deck offsets for Stage 2 (tucked layers peeking below)
      const deckScale = colScale * 1.35
      const deckStepY = isLg ? 11 : 9
      const deckY = [
        -1.5 * deckStepY, // Card 0 (top, highest)
        -0.5 * deckStepY, // Card 1 (peeks 11px below Card 0)
        +0.5 * deckStepY, // Card 2 (peeks 11px below Card 1)
        +1.5 * deckStepY, // Card 3 (peeks 11px below Card 2)
      ]

      const targetStackY = isLg ? 54 : isMd ? 46 : 38
      const vw = window.innerWidth / 100

      /* ━━━━━━━━━━━━━━━━ INITIAL STATES ━━━━━━━━━━━━━━━━ */

      // Intro overlay & background: matching signature gallery background (#f7f6f2)
      gsap.set(overlay, { display: "block", backgroundColor: "#f7f6f2", opacity: 1 })

      // Left words
      if (leftWord1) gsap.set(leftWord1, { opacity: 0, y: 15, x: 0 })
      if (leftWord2) gsap.set(leftWord2, { opacity: 0, y: 15, x: 0 })

      // Right label
      if (rightLabel) gsap.set(rightLabel, { opacity: 0, x: isMd ? 25 : 8 })

      // Subtitle
      if (subtitle) gsap.set(subtitle, { opacity: 0, y: 15 })

      // The 4 Cards — start centered at scale 0.05, hidden
      cards.forEach((card, i) => {
        gsap.set(card, {
          x: 0,
          y: 0,
          scale: 0.05,
          rotation: 0,
          opacity: 0,
          zIndex: HERO_CARDS.length - i,
          transformOrigin: "center center",
        })
      })

      // Inner card badges & info text — hidden during thumbnail phases
      gsap.set(".card-content", { opacity: 0 })

      // Hero section elements — hidden
      gsap.set(chars, { yPercent: 110, opacity: 0, filter: "blur(8px)" })
      gsap.set(navbarRef.current,    { opacity: 0, y: -35 })
      gsap.set(heroLeftRef.current,  { opacity: 0, y: 18 })
      gsap.set(footerRef.current,    { opacity: 0, y: 18 })

      /* ━━━━━━━━━━━━━━━━ MASTER TIMELINE (RELAXED & AIRY) ━━━━━━━━━━━━━━━━ */

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(overlay, { display: "none" })
          applyFan(0)
          setIntroDone(true)
          shuffleTimer.current = setInterval(() => {
            if (!isHoveredRef.current) shuffle()
          }, 4500)
        },
      })
      tlRef.current = tl

      /* ───────────────────────────────────────────────────────────────────
         STAGE 1 (0.0s – 1.6s): Initial Canvas & 1 Centered Card
         ─────────────────────────────────────────────────────────────────── */
      tl.to(subtitle, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 0.20)
      tl.to(rightLabel, { opacity: 1, x: 0, duration: 0.9, ease: "power3.out" }, 0.28)
      tl.to([leftWord1, leftWord2], { opacity: 1, y: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" }, 0.35)

      // Card 0 appears at center — soft, floaty scale
      tl.to(cards[0], {
        opacity:  1,
        scale:    colScale,
        duration: 1.0,
        ease:     "power2.out",
      }, 0.50)

      /* ───────────────────────────────────────────────────────────────────
         STAGE 2 (1.8s – 3.2s): Stepped Deck Expansion
         Cards 1-3 peek out from behind Card 0 in an elegant stacked deck.
         ─────────────────────────────────────────────────────────────────── */
      cards.forEach((card, idx) => {
        tl.to(card, {
          opacity:  1,
          scale:    deckScale,
          y:        deckY[idx],
          x:        0,
          rotation: 0,
          duration: 1.10,
          ease:     "power3.out",
        }, 1.80 + idx * 0.05)
      })

      /* ───────────────────────────────────────────────────────────────────
         STAGE 3 (3.3s – 5.1s): Glide into 4-Card Vertical Column
         ─────────────────────────────────────────────────────────────────── */
      cards.forEach((card, idx) => {
        tl.to(card, {
          y:        colY[idx],
          x:        0,
          scale:    colScale,
          rotation: 0,
          duration: 1.25,
          ease:     "power3.inOut",
        }, 3.30 + idx * 0.05)
      })

      // Left text category focus shift
      const shift1X = isMd ? -18 : -4
      const shift2X = isMd ? -6 : 0
      tl.to(leftWord1, { x: shift1X, opacity: 0.35, duration: 1.0, ease: "power2.out" }, 3.50)
      tl.to(leftWord2, { x: shift2X, opacity: 1.0, scale: isMd ? 1.05 : 1.02, duration: 1.0, ease: "power2.out" }, 3.50)

      // Hold in vertical column for calm appreciation
      tl.to({}, { duration: 0.6 }, 4.6)

      /* ───────────────────────────────────────────────────────────────────
         STAGE 4 (5.2s – 7.2s): The Grand Bloom & Homepage Reveal
         ─────────────────────────────────────────────────────────────────── */

      // 1. Intro text elements fade out gently
      tl.to([leftWord1, leftWord2, rightLabel, subtitle], {
        opacity:  0,
        y:        -12,
        duration: 0.55,
        ease:     "power2.inOut",
      }, 5.20)

      // 2. Intro overlay fades out seamlessly
      tl.to(overlay, {
        opacity:  0,
        duration: 0.80,
        ease:     "power2.inOut",
      }, 5.30)

      // 3. CARDS BLOOM majestically into the fanned stack!
      tl.to(cards[0], {
        scale:    1,
        y:        targetStackY,
        x:        0,
        rotation: 0,
        duration: 1.45,
        ease:     "expo.out",
      }, 5.40)

      tl.to(cards[1], {
        scale:    0.98,
        y:        targetStackY + FAN_CONFIGS[1].y * vw,
        x:        FAN_CONFIGS[1].x * vw,
        rotation: FAN_CONFIGS[1].rotation,
        duration: 1.45,
        ease:     "expo.out",
      }, 5.48)

      tl.to(cards[2], {
        scale:    0.96,
        y:        targetStackY + FAN_CONFIGS[2].y * vw,
        x:        FAN_CONFIGS[2].x * vw,
        rotation: FAN_CONFIGS[2].rotation,
        duration: 1.45,
        ease:     "expo.out",
      }, 5.56)

      tl.to(cards[3], {
        scale:    0.94,
        y:        targetStackY + FAN_CONFIGS[3].y * vw,
        x:        FAN_CONFIGS[3].x * vw,
        rotation: FAN_CONFIGS[3].rotation,
        duration: 1.45,
        ease:     "expo.out",
      }, 5.64)

      // 4. Card badges & titles fade in softly
      tl.to(".card-content", {
        opacity:  1,
        duration: 0.90,
        ease:     "power2.out",
      }, 5.90)

      // 5. Giant wordmark letters rise gracefully
      tl.to(chars, {
        yPercent: 0,
        opacity:  1,
        filter:   "blur(0px)",
        stagger:  0.035,
        duration: 1.30,
        ease:     "expo.out",
      }, 5.80)

      // 6. Navbar drops
      tl.to(navbarRef.current, {
        opacity:  1,
        y:        0,
        duration: 1.0,
        ease:     "power3.out",
      }, 6.20)

      // 7. Studio description
      if (heroLeftRef.current) {
        tl.to(heroLeftRef.current, {
          opacity:  1,
          y:        0,
          duration: 0.90,
          ease:     "power2.out",
        }, 6.50)
      }

      // 8. Footer dots
      tl.to(footerRef.current, {
        opacity:  1,
        y:        0,
        duration: 0.70,
        ease:     "power2.out",
      }, 6.80)

      return () => {
        tl.kill()
        if (shuffleTimer.current) clearInterval(shuffleTimer.current)
      }
    },
    { scope: rootRef }
  )

  /* Escape key listener (still functional without visual button) */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && tlRef.current && !introDone) {
        tlRef.current.progress(1)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [introDone])

  /* Hover expand */
  const onEnter = () => { setIsHovered(true);  isHoveredRef.current = true;  applyFan(0.65) }
  const onLeave = () => { setIsHovered(false); isHoveredRef.current = false; applyFan(0.65) }

  const activeTop = cardOrder[0] ?? 0

  /* ─── RENDER ─────────────────────────────────────────────────────────────── */
  return (
    <section
      ref={rootRef}
      onMouseMove={onMouseMove}
      className="relative h-screen w-full flex flex-col justify-between overflow-hidden bg-[#f7f6f2] select-none"
      aria-label="Beranda galleri.yo"
    >

      {/* ══════════════════════════════════════════════════════════════════════
          INTRO OVERLAY (Light soft cream #f7f6f2, fixed, z-30)
          Clean & minimal opening.
          On mobile (< sm): Title words are arranged neatly in a row:
          KIRI (Portofolio) - CENTER (Kreator, behind the cards) - KANAN (Berkarya.)
          On desktop (>= sm): Classic editorial layout (Portofolio Kreator on left, Berkarya on right)
      ══════════════════════════════════════════════════════════════════════ */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-30 pointer-events-none will-change-[opacity]"
        aria-hidden={introDone}
      >
        {/* Full-width container across the screen at vertical center */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full px-4 sm:px-12 lg:px-16 pointer-events-none select-none flex items-center justify-between">
          {/* Left Wrapper / Mobile Left & Center */}
          <div className="contents sm:flex sm:items-center sm:gap-3.5 lg:sm:gap-4">
            {/* ── KIRI: "Portofolio" ── */}
            <span
              ref={leftWord1Ref}
              className="font-black text-xs sm:text-3xl lg:text-4xl tracking-wider sm:tracking-tight text-neutral-800 uppercase whitespace-nowrap will-change-transform text-left"
            >
              Portofolio
            </span>

            {/* ── CENTER (Mobile): "Kreator" positioned behind card animation / DESKTOP: Placed next to Portofolio ── */}
            <span
              ref={leftWord2Ref}
              className="font-black text-xs sm:text-3xl lg:text-4xl tracking-wider sm:tracking-tight text-neutral-800 uppercase whitespace-nowrap will-change-transform text-center sm:text-left absolute inset-x-0 mx-auto w-max sm:static sm:inset-auto sm:mx-0 sm:w-auto"
            >
              Kreator
            </span>
          </div>

          {/* ── KANAN: "Berkarya." ── */}
          <div className="select-none">
            <span
              ref={rightLabelRef}
              className="block font-black text-xs sm:text-3xl lg:text-4xl tracking-wider sm:tracking-tight text-neutral-800 uppercase whitespace-nowrap will-change-transform text-right"
            >
              Berkarya.
            </span>
          </div>
        </div>

        {/* ── Bottom subtitle (responsive wrapping for mobile) ── */}
        <div className="absolute bottom-6 sm:bottom-10 inset-x-0 mx-auto px-4 select-none text-center max-w-sm sm:max-w-none">
          <p
            ref={subtitleRef}
            className="text-[10px] sm:text-xs text-neutral-500 tracking-wider text-center whitespace-normal sm:whitespace-nowrap will-change-transform leading-relaxed"
          >
            galleri.yo — Brand and digital studio shaping authentic identities in Bali.
          </p>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          BACKGROUND PARALLAX AMBIENT GLOW (Driven by ref, zero React re-renders)
      ══════════════════════════════════════════════════════════════════════ */}
      <div
        ref={glowRef}
        className="absolute inset-0 pointer-events-none z-0 will-change-transform"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[540px] bg-blue-300/15 rounded-full blur-[150px]" />
        <div className="absolute top-1/4 left-1/4 w-[460px] h-[460px] bg-amber-300/12 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-300/10 rounded-full blur-[140px]" />
      </div>

      {/* Film grain */}
      <div className="absolute inset-0 opacity-[0.022] pointer-events-none z-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* ══════════════════════════════════════════════════════════════════════
          NAVBAR (z-50)
      ══════════════════════════════════════════════════════════════════════ */}
      <div
        ref={navbarRef}
        className="relative z-50 w-full will-change-transform"
      >
        <LiquidGlassNavbar active="home" />
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          STUDIO DESCRIPTION (top-left, z-30, WITHOUT ® icon)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="relative z-30 w-full px-6 sm:px-10 lg:px-14 pointer-events-none mt-2 sm:mt-3">
        <div
          ref={heroLeftRef}
          className="max-w-[280px] sm:max-w-sm lg:max-w-[420px] pointer-events-auto will-change-transform"
        >
          <p className="text-sm sm:text-[15px] lg:text-[16px] text-neutral-800 leading-relaxed">
            <strong className="font-bold text-neutral-950">galleri.yo</strong>{" "}
            is a brand and digital studio shaping authentic identities, photography portfolios, and modern web experiences in Bali.
          </p>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          FANNED CARD STACK (center, z-40 — single source of cards)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="relative flex-1 w-full flex items-center justify-center min-h-[360px] sm:min-h-[440px] overflow-visible z-40">
        <div
          ref={stackWrapRef}
          className="relative flex items-center justify-center will-change-transform"
        >
          {/* Size anchor — the actual interactive cards live here */}
          <div
            ref={stackRef}
            onMouseEnter={onEnter}
            onMouseLeave={onLeave}
            className="relative w-[235px] sm:w-[275px] md:w-[310px] lg:w-[340px] aspect-[3/4] perspective-[1200px]"
          >
            {HERO_CARDS.map((card, index) => {
              const Icon  = card.icon
              const isTop = cardOrder[0] === index
              const si    = cardOrder.indexOf(index)
              return (
                <div
                  key={card.id}
                  ref={el => { cardsRef.current[index] = el }}
                  onClick={shuffle}
                  className="absolute inset-0 rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer group will-change-transform bg-neutral-900 opacity-0"
                  style={{
                    transformStyle: "preserve-3d",
                    zIndex: HERO_CARDS.length - (si >= 0 ? si : index),
                    boxShadow: isTop
                      ? "0 28px 56px -12px rgba(0,0,0,.45), 0 8px 24px -6px rgba(0,0,0,.25)"
                      : "0 18px 36px -10px rgba(0,0,0,.35)",
                  }}
                  tabIndex={isTop ? 0 : -1}
                  role="button"
                  aria-label={`Kartu ${card.title}`}
                  onKeyDown={e => { if (e.key === "Enter" || e.key === " ") shuffle() }}
                >
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    sizes="(max-width:640px) 235px,(max-width:1024px) 310px,340px"
                    priority
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Badge — reveals at bloom */}
                  <div className="card-content absolute top-3 left-3 sm:top-3.5 sm:left-3.5 z-20 pointer-events-none will-change-[opacity]">
                    <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded-full backdrop-blur-md bg-black/55 text-white border border-white/20">
                      <Icon size={10} className="text-blue-300" /> {card.badge}
                    </span>
                  </div>

                  {/* Bottom info + nav — reveals at bloom in clean glassmorphic capsule (NO black vignette over photo) */}
                  <div className="card-content absolute bottom-3 left-3 right-3 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 z-20 flex items-end justify-between pointer-events-auto will-change-[opacity]">
                    <div className="max-w-[75%] px-3 py-1.5 rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 shadow-sm">
                      <h2 className="text-xs sm:text-sm font-bold tracking-tight text-white drop-shadow-sm truncate">{card.title}</h2>
                      <p  className="text-[10px] sm:text-[11px] mt-0.5 font-medium text-white/80 truncate">{card.subtitle}</p>
                    </div>
                    <button
                      onClick={e => goTo(card.route, e)}
                      aria-label={`Buka ${card.title}`}
                      className="w-8 h-8 rounded-full bg-white text-neutral-900 hover:bg-[#0055bf] hover:text-white flex items-center justify-center transition-all shadow-md hover:scale-110 active:scale-95 cursor-pointer z-30"
                    >
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          BOTTOM: Giant Wordmark (WITHOUT ®) + Selector dots
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pb-2 sm:pb-3 flex flex-col items-center">

        {/* Giant editorial wordmark (pure GALLERI.YO without ® symbol) */}
        <div className="w-full overflow-hidden leading-[0.78] select-none pointer-events-none z-10">
          <h1
            className="w-full text-center font-black tracking-[-0.055em] text-neutral-950 uppercase leading-[0.78] whitespace-nowrap drop-shadow-xs"
            style={{ fontSize: "clamp(2.4rem, 14.2vw, 16.5rem)" }}
          >
            {WORDMARK.map((item, idx) => (
              <span
                key={item.key}
                className="inline-block overflow-hidden py-1 sm:py-2"
                style={{ lineHeight: 0.78 }}
              >
                <span
                  ref={el => { charsRef.current[idx] = el }}
                  className="inline-block will-change-transform"
                  style={{ transformOrigin: "bottom center" }}
                >
                  {item.char}
                </span>
              </span>
            ))}
          </h1>
        </div>

        {/* Selector dots */}
        <footer
          ref={footerRef}
          className="relative z-20 pt-1.5 pb-1 flex items-center justify-center will-change-transform"
        >
          <div className="flex items-center gap-2">
            {HERO_CARDS.map((_, di) => (
              <button
                key={di}
                onClick={() => {
                  const ci = cardOrder.indexOf(di)
                  if (ci > 0) {
                    const next = [...cardOrder.slice(ci), ...cardOrder.slice(0, ci)]
                    cardOrderRef.current = next
                    setCardOrder(next)
                    applyFan(0.65)
                  }
                }}
                aria-label={`Pilih kartu ${di + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${di === activeTop ? "w-7 bg-neutral-900" : "w-2 bg-neutral-300 hover:bg-neutral-500"}`}
              />
            ))}
          </div>
        </footer>
      </div>
    </section>
  )
}
