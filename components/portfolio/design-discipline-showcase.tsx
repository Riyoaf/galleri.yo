"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import Image from "next/image"
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
} from "framer-motion"
import { AnimatedTitle, ShowUpText } from "@/components/animations/AnimatedTitle"
import { PortfolioItem } from "@/lib/use-site-data"
import {
  Figma,
  Type,
  Component,
  ArrowUpRight,
  Smartphone,
  Layers,
  Sparkles,
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

export interface DesignProjectItem {
  id: string
  number: string
  title: string
  description: string
  whatYouGet: string[]
  tools: string[]
  stats: { label: string; value: string }[]
  badgeText: string
  image?: string
  carouselPosts?: InstagramPost[]
  figmaUrl?: string
  previewType:
    | "saas-booking"
    | "mobile-app"
    | "design-system"
    | "type-specimen"
    | "fluid-scale"
    | "brand-monogram"
    | "instagram-slider"
    | "custom-image"
}

// 3 data items khusus untuk UI/UX Design
const UIUX_ITEMS: DesignProjectItem[] = [
  {
    id: "uiux-booking",
    number: "01",
    title: "UI/UX Product Design",
    description:
      "Perancangan pengalaman antarmuka digital yang berpusat pada pengguna (user-centered), memadukan estetika visual editorial modern, arsitektur informasi terstruktur, dan validasi riset untuk produk web & SaaS berdaya konversi tinggi.",
    whatYouGet: ["Mobile App Design", "Web SaaS Dashboard", "Interactive Wireframes", "High-Fi Prototype"],
    tools: ["Figma", "FigJam", "Miro", "Protopie"],
    stats: [
      { label: "Usability Score", value: "98/100" },
      { label: "Design Frames", value: "48+ Screens" },
      { label: "User Flows", value: "12 Journeys" },
    ],
    badgeText: "Flagship Discipline",
    previewType: "saas-booking",
  },
  {
    id: "uiux-mobile",
    number: "02",
    title: "Mobile Application Experience",
    description:
      "Desain aplikasi mobile native berkecepatan tinggi dengan navigasi jempol ergonomis, mikro-haptik responsif, modal bottom-sheet intuitif, serta adaptasi pedoman Human Interface Guidelines (Apple) dan Material 3.",
    whatYouGet: ["iOS & Android UI", "Gesture & Haptics Flow", "Micro-Interactions", "App Store Assets"],
    tools: ["Figma", "SwiftUI Ready", "Lottie", "Principle"],
    stats: [
      { label: "Platform Parity", value: "iOS + Android" },
      { label: "Thumb Zone Ease", value: "100%" },
      { label: "Motion Rate", value: "60 FPS" },
    ],
    badgeText: "Mobile-First UX",
    previewType: "mobile-app",
  },
  {
    id: "uiux-system",
    number: "03",
    title: "Modular Design System",
    description:
      "Pondasi sistem desain modular end-to-end dengan variabel token warna semantik, tipografi skala modular, autolayout multi-state, dan pustaka komponen yang mempercepat iterasi tim produk.",
    whatYouGet: ["Design Tokens", "Component Library", "Auto-Layout Variants", "Usage Guidelines"],
    tools: ["Figma Variables", "Storybook", "Tailwind CSS", "Zeroheight"],
    stats: [
      { label: "Reusable Components", value: "120+ Variants" },
      { label: "Design Tokens", value: "85 Variables" },
      { label: "Consistency Score", value: "100%" },
    ],
    badgeText: "Modular & Scalable",
    previewType: "design-system",
  },
]

// 6 Curated Instagram Posts untuk Typografi Showcase
export interface InstagramPost {
  id: string
  image: string
  title: string
  subtitle: string
  tag: string
  likes: number
  comments: number
  date: string
  caption: string
}

const INSTAGRAM_TYPOGRAPHY_POSTS: InstagramPost[] = [
  {
    id: "typo-post-1",
    image: "/uploads/shot_1793986459853_edit_ps.jpg",
    title: "Editorial Font Pairing",
    subtitle: "Bali, Indonesia • Vol. 01",
    tag: "Font Pairing",
    likes: 1428,
    comments: 48,
    date: "2 HARI LALU",
    caption: "Eksplorasi tipografi editorial memadukan serif klasik dengan grotesque sans modern untuk sampul publikasi.",
  },
  {
    id: "typo-post-2",
    image: "/uploads/shot_1793986337763_edit_kris_1.jpg",
    title: "Modular Scale & Hierarchy",
    subtitle: "galleri.yo Studio • Layout System",
    tag: "Type Specimen",
    likes: 2184,
    comments: 86,
    date: "4 HARI LALU",
    caption: "Sistem skala modular rasio 1.25 (Major Third) menciptakan harmoni visual antar tingkat heading dan body copy.",
  },
  {
    id: "typo-post-3",
    image: "/uploads/shot_1793986632353_DITA_clear7.jpg",
    title: "Optical Kerning & Spacing",
    subtitle: "Editorial Lab • Specimen 03",
    tag: "Modular Scale",
    likes: 1895,
    comments: 62,
    date: "1 MINGGU LALU",
    caption: "Penataan optical kerning dan tracking ketat pada karakter display untuk menonjolkan ekspresi artistik.",
  },
  {
    id: "typo-post-4",
    image: "/uploads/shot_1793986558772_carissa_post-11.jpg",
    title: "Brand Monogram & Identity",
    subtitle: "Creative Identity • galleri.yo",
    tag: "Brand Guide",
    likes: 2450,
    comments: 112,
    date: "2 MINGGU LALU",
    caption: "Desain monogram dan identitas tipografi bespoke dengan ligatur kustom untuk media cetak dan layar digital.",
  },
  {
    id: "typo-post-5",
    image: "/uploads/shot_1793986238915_iqbal_yd-20.jpg",
    title: "Negative Space & Balance",
    subtitle: "Archive Series • Vol. 05",
    tag: "Editorial Aesthetic",
    likes: 1672,
    comments: 39,
    date: "3 MINGGU LALU",
    caption: "Pemanfaatan negative space dan tata letak tipografi asimetris untuk memandu fokus pembaca secara natural.",
  },
  {
    id: "typo-post-6",
    image: "/uploads/shot_1793985871181_iqbal_yd-24.jpg",
    title: "OpenType Digital Specimen",
    subtitle: "Digital Specimen • Vol. 06",
    tag: "Fluid Scale",
    likes: 1940,
    comments: 73,
    date: "1 BULAN LALU",
    caption: "Penerapan fitur OpenType: angka tabular, ligatur kontekstual, dan alternatif karakter dalam tata letak editorial modern.",
  },
]

// Showcase item khusus untuk Typografi dengan Instagram Photo Carousel
const TYPOGRAPHY_ITEMS: DesignProjectItem[] = [
  {
    id: "typo-specimen",
    number: "01",
    title: "Editorial & Digital Typography",
    description:
      "Eksplorasi sistem tipografi editorial modern yang memadukan ekspresi visual berani, hierarki proporsional berbasis rasio modular 1.25, kerning & tracking presisi, serta panduan tipografi digital untuk publikasi web dan editorial brand.",
    whatYouGet: ["Editorial Font Pairing", "Type Specimen", "Modular Scale System", "Brand Typography Guide"],
    tools: ["Host Grotesk", "Adobe InDesign", "Figma", "Glyphs", "Fontstand"],
    stats: [
      { label: "Post Format", value: "4:5 Instagram" },
      { label: "Display Cards", value: "3 In-View" },
      { label: "Navigation", value: "Slide / Swipe" },
    ],
    badgeText: "Instagram Editorial Post",
    previewType: "instagram-slider",
  },
]

/**
 * ScrollRevealDesignCard:
 * Mengadopsi animasi bottom-to-top clip-path reveal sehalus sutra dari bagian Pengalaman Kerja di profile.
 * Dikonfigurasi forward-only (monotonik naik): animasi berjalan sekali saat masuk viewport,
 * dan TIDAK PERNAH menutup atau hilang kembali saat scroll keluar / scroll ke atas.
 */
function ScrollRevealDesignCard({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Track scrolling secara presisi untuk setiap kartu individu (offset identik pengalaman kerja profile)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 98%", "start 55%"],
  })

  // Forward-only motion value: nilai hanya boleh bertambah maju (0 -> 1), tidak pernah berkurang mundur
  const maxProgress = useMotionValue(0)

  useEffect(() => {
    const checkInitial = () => {
      const current = scrollYProgress.get()
      if (current > maxProgress.get()) {
        maxProgress.set(current)
      }
    }
    checkInitial()
    const raf = requestAnimationFrame(checkInitial)
    return () => cancelAnimationFrame(raf)
  }, [scrollYProgress, maxProgress])

  // Dengarkan perubahan scroll, hanya izinkan progres maju (one-shot entrance, no exit animation)
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest > maxProgress.get()) {
      maxProgress.set(latest)
    }
  })

  // Silky smooth spring interpolation (identik dengan ScrollRevealExperienceCard di profile)
  const smoothProgress = useSpring(maxProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.0005,
  })

  // Clip-path reveals gradually from bottom to top:
  // inset(top right bottom left)
  // at 0: inset(100% 0% 0% 0%) -> top cutoff is 100% (hidden from top down)
  // at 1: inset(0% 0% 0% 0%)   -> 100% fully open
  const clipPath = useTransform(
    smoothProgress,
    [0, 1],
    ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
  )

  // Gentle subtle parallax translation, scale, and opacity for buttery entrance
  const cardY = useTransform(smoothProgress, [0, 1], ["5%", "0%"])
  const cardScale = useTransform(smoothProgress, [0, 1], [1.04, 1.0])
  const cardOpacity = useTransform(smoothProgress, [0, 0.2], [0.35, 1.0])

  return (
    <div ref={containerRef} className="w-full">
      <motion.div
        style={{
          clipPath,
          y: cardY,
          scale: cardScale,
          opacity: cardOpacity,
        }}
        className={`relative w-full rounded-none overflow-hidden will-change-[clip-path,transform,opacity] ${className}`}
      >
        {children}
      </motion.div>
    </div>
  )
}

function PhotoSlideCard({ post }: { post: InstagramPost }) {
  return (
    <div className="relative aspect-[4/5] w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-100 shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] transition-all duration-300 group select-none">
      <Image
        src={post.image}
        alt={post.title}
        fill
        sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 30vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
    </div>
  )
}

function InstagramTypographySlider({
  posts = INSTAGRAM_TYPOGRAPHY_POSTS,
}: {
  posts?: InstagramPost[]
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)

  const checkScroll = useCallback(() => {
    if (!scrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setCanScrollLeft(scrollLeft > 10)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)

    const cardWidth = scrollWidth / Math.max(posts.length, 1)
    const currentIdx = Math.round(scrollLeft / cardWidth)
    setActiveIndex(Math.min(Math.max(currentIdx, 0), posts.length - 1))
  }, [posts.length])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    checkScroll()
    el.addEventListener("scroll", checkScroll, { passive: true })
    window.addEventListener("resize", checkScroll)
    return () => {
      el.removeEventListener("scroll", checkScroll)
      window.removeEventListener("resize", checkScroll)
    }
  }, [checkScroll])

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return
    const container = scrollRef.current
    // Scroll by roughly 1 card width + gap
    const scrollAmount = container.clientWidth * (typeof window !== "undefined" && window.innerWidth >= 1024 ? 0.35 : 0.85)
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    })
  }

  const scrollToIndex = (index: number) => {
    if (!scrollRef.current) return
    const container = scrollRef.current
    const cardWidth = container.scrollWidth / Math.max(posts.length, 1)
    container.scrollTo({
      left: cardWidth * index,
      behavior: "smooth",
    })
  }

  return (
    <div className="w-full flex flex-col gap-4 relative">
      
      {/* Top Controls Bar: Counter and Slide Arrow Buttons */}
      <div className="flex items-center justify-end gap-2 px-1 mb-1">
        {/* Counter pill */}
        <span className="text-xs font-mono font-medium text-neutral-600 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full border border-neutral-200/90 shadow-2xs">
          {activeIndex + 1} / {posts.length}
        </span>

        <button
          type="button"
          onClick={() => scroll("left")}
          disabled={!canScrollLeft}
          aria-label="Slide sebelumnya"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/90 shadow-xs flex items-center justify-center text-neutral-700 hover:text-neutral-950 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => scroll("right")}
          disabled={!canScrollRight}
          aria-label="Slide berikutnya"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/90 shadow-xs flex items-center justify-center text-neutral-700 hover:text-neutral-950 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Main Slidable Track:
          - Display awal 3 card foto pada desktop (`lg:w-[calc((100%-2.5rem)/3)]`)
          - 2 card pada tablet (`sm:w-[calc((100%-1.25rem)/2)]`)
          - 1 card penuh dengan peek pada mobile (`w-[84vw]`)
          - Snap-x mandatory untuk sensasi slide mulus mirip Instagram carousel
      */}
      <div className="relative group/slider">
        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-3 pt-1 -mx-1 px-1"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {posts.map((post) => (
            <div
              key={post.id}
              className="shrink-0 snap-start w-[84vw] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] max-w-[360px]"
            >
              <PhotoSlideCard post={post} />
            </div>
          ))}
        </div>

        {/* Floating Side Slide Buttons for Desktop */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Slide kiri"
            className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/90 shadow-md items-center justify-center text-neutral-800 hover:bg-white transition-all cursor-pointer z-20"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Slide kanan"
            className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/90 shadow-md items-center justify-center text-neutral-800 hover:bg-white transition-all cursor-pointer z-20"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {/* Bottom Pagination Dots */}
      <div className="flex items-center justify-center gap-1.5 pt-2">
        {posts.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => scrollToIndex(i)}
            aria-label={`Buka slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              i === activeIndex
                ? "w-6 bg-neutral-900"
                : "w-1.5 bg-neutral-300 hover:bg-neutral-400"
            }`}
          />
        ))}
      </div>

    </div>
  )
}

interface DesignDisciplineShowcaseProps {
  initialDiscipline?: "uiux" | "typography"
  portfolioItems?: PortfolioItem[]
}

export function DesignDisciplineShowcase({
  initialDiscipline = "uiux",
  portfolioItems = [],
}: DesignDisciplineShowcaseProps = {}) {
  const [activeCategory, setActiveCategory] = useState<"uiux" | "typography">(initialDiscipline)

  const rawTypoItems = portfolioItems.filter((item) =>
    ["typografi", "typography", "typhograpi & carousel", "typografi & carousel"].includes(
      (item.category || "").toLowerCase()
    )
  )

  const multiSectionTypoItems: DesignProjectItem[] = rawTypoItems
    .filter((item) => Array.isArray(item.images) && item.images.length > 0)
    .map((item, i) => ({
      id: item.id,
      number: String(i + 1).padStart(2, "0"),
      title: item.title,
      description: item.description || item.subtitle,
      whatYouGet:
        item.tags && item.tags.length > 0
          ? item.tags
          : ["Editorial Font Pairing", "Type Specimen"],
      tools: ["Host Grotesk", "Figma"],
      stats: [
        { label: "Post Format", value: "4:5 Carousel" },
        { label: "Total Slide", value: `${item.images?.length || 1} Foto` },
      ],
      badgeText: "Typhograpi & Carousel",
      previewType: "instagram-slider",
      carouselPosts: (item.images || []).map((imgSrc, imgIdx) => ({
        id: `${item.id}-img-${imgIdx}`,
        image: imgSrc,
        title: `${item.title} ${imgIdx + 1}`,
        subtitle: item.subtitle,
        tag: "Typhograpi & Carousel",
        likes: 1200 + imgIdx * 120,
        comments: 30 + imgIdx * 5,
        date: item.createdAt || "TERBARU",
        caption: item.description || item.subtitle,
      })),
    }))

  const legacySingleTypoPosts: InstagramPost[] = rawTypoItems
    .filter((item) => !Array.isArray(item.images) || item.images.length === 0)
    .map((item, i) => ({
      id: item.id,
      image: item.src,
      title: item.title,
      subtitle: item.subtitle,
      tag: "Typhograpi & Carousel",
      likes: 1200 + i * 150,
      comments: 30 + i * 8,
      date: item.createdAt || "TERBARU",
      caption: item.subtitle,
    }))

  const typographyPosts =
    legacySingleTypoPosts.length > 0 ? legacySingleTypoPosts : INSTAGRAM_TYPOGRAPHY_POSTS

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const tab = params.get("tab")
      if (tab === "typography" || tab === "typografi") {
        setActiveCategory("typography")
      } else if (tab === "uiux") {
        setActiveCategory("uiux")
      }
    }
  }, [])

  const handleSelectDiscipline = (category: "uiux" | "typography") => {
    setActiveCategory(category)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      if (category === "typography") {
        url.searchParams.set("tab", "typography")
      } else {
        url.searchParams.delete("tab")
      }
      window.history.replaceState(null, "", url.toString())
    }
  }

  // Map Design (UI/UX) items from database portfolioItems (or fallback to UIUX_ITEMS)
  const dynamicUiUxItems: DesignProjectItem[] = portfolioItems
    .filter((item) => (item.category || "").toLowerCase() === "design")
    .map((item, i) => {
      const preset = UIUX_ITEMS.find((u) => u.id === item.id)
      const hasCustomImage = !!item.src && item.src !== "mockup"
      return {
        id: item.id,
        number: String(i + 1).padStart(2, "0"),
        title: item.title,
        description: item.description || item.subtitle,
        whatYouGet:
          item.tags && item.tags.length > 0
            ? item.tags
            : preset?.whatYouGet || ["UI/UX Design", "Interactive Prototype"],
        tools: preset?.tools || ["Figma", "Design System"],
        stats: preset?.stats || [
          { label: "Status", value: "Published" },
          { label: "Updated", value: item.createdAt || "Terbaru" },
        ],
        badgeText: preset?.badgeText || "UI/UX Portfolio",
        image: hasCustomImage ? item.src : undefined,
        figmaUrl: item.figmaUrl || undefined,
        previewType: hasCustomImage ? "custom-image" : preset?.previewType || "saas-booking",
      }
    })

  const uiuxItems = dynamicUiUxItems.length > 0 ? dynamicUiUxItems : UIUX_ITEMS

  const typographySections: DesignProjectItem[] =
    multiSectionTypoItems.length > 0
      ? multiSectionTypoItems
      : TYPOGRAPHY_ITEMS.map((item) => ({
          ...item,
          carouselPosts: typographyPosts,
        }))

  const currentItems = activeCategory === "uiux" ? uiuxItems : typographySections

  return (
    <div className="w-full">
      {/* 2-Column Split Layout dengan garis vertikal pemisah sisi kiri & kanan memanjang penuh */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        
        {/* ================================================================= */}
        {/* LEFT COLUMN: Sticky Discipline Navigation (Hanya UI/UX & Typografi) */}
        {/* Garis vertikal memanjang penuh di sisi kanan (lg:border-r)         */}
        {/* ================================================================= */}
        <aside className="lg:col-span-3 lg:border-r lg:border-neutral-300/80">
          <div className="lg:sticky lg:top-28 z-20 lg:pr-8 xl:pr-10 py-6 lg:py-10">
            
            {/* Desktop Vertical Menu */}
            <nav aria-label="Design Disciplines" className="hidden lg:flex flex-col items-start gap-4">
              <button
                type="button"
                onClick={() => handleSelectDiscipline("uiux")}
                className={`group flex items-center gap-3 text-left transition-all duration-200 cursor-pointer select-none py-1.5 ${
                  activeCategory === "uiux"
                    ? "text-neutral-950 font-semibold text-lg lg:text-xl translate-x-1"
                    : "text-neutral-500 hover:text-neutral-900 text-base lg:text-lg font-light hover:translate-x-0.5"
                }`}
              >
                {/* Active Indicator Bullet Dot */}
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-all duration-200 ${
                    activeCategory === "uiux"
                      ? "bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)] scale-110"
                      : "bg-transparent scale-0 group-hover:bg-neutral-400 group-hover:scale-75"
                  }`}
                />
                <span className="font-sans tracking-tight">UI/UX Design</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectDiscipline("typography")}
                className={`group flex items-center gap-3 text-left transition-all duration-200 cursor-pointer select-none py-1.5 ${
                  activeCategory === "typography"
                    ? "text-neutral-950 font-semibold text-lg lg:text-xl translate-x-1"
                    : "text-neutral-500 hover:text-neutral-900 text-base lg:text-lg font-light hover:translate-x-0.5"
                }`}
              >
                {/* Active Indicator Bullet Dot */}
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-all duration-200 ${
                    activeCategory === "typography"
                      ? "bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)] scale-110"
                      : "bg-transparent scale-0 group-hover:bg-neutral-400 group-hover:scale-75"
                  }`}
                />
                <span className="font-sans tracking-tight">Typhograpi &amp; Carousel</span>
              </button>
            </nav>

            {/* Mobile / Tablet Horizontal Scrollable Pill Bar */}
            <div className="flex lg:hidden overflow-x-auto pb-4 scrollbar-none gap-2 -mx-2 px-2 border-b border-neutral-300/80 mb-6">
              <button
                type="button"
                onClick={() => handleSelectDiscipline("uiux")}
                className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                  activeCategory === "uiux"
                    ? "bg-neutral-950 text-white shadow-md font-semibold"
                    : "bg-white/80 text-neutral-600 border border-neutral-200/80 hover:bg-white"
                }`}
              >
                {activeCategory === "uiux" && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                <span>UI/UX Design</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectDiscipline("typography")}
                className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                  activeCategory === "typography"
                    ? "bg-neutral-950 text-white shadow-md font-semibold"
                    : "bg-white/80 text-neutral-600 border border-neutral-200/80 hover:bg-white"
                }`}
              >
                {activeCategory === "typography" && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                <span>Typhograpi &amp; Carousel</span>
              </button>
            </div>

          </div>
        </aside>

        {/* ================================================================= */}
        {/* RIGHT COLUMN: 3 Data Items per Kategori dengan Garis Batas Statis */}
        {/* ================================================================= */}
        <main className="lg:col-span-9 w-full flex flex-col divide-y divide-neutral-300/80">
          {currentItems.map((item, idx) => (
            <article
              key={item.id}
              className={`w-full flex flex-col ${
                idx === 0
                  ? "pt-4 sm:pt-6 lg:pt-10 pb-8 sm:pb-12 lg:pb-20"
                  : idx === currentItems.length - 1
                  ? "pt-6 sm:pt-10 lg:pt-16 pb-2 sm:pb-6 lg:pb-20"
                  : "py-6 sm:py-10 lg:py-20"
              } lg:pl-8 xl:pl-12`}
            >

              {/* Header Row: [01] Title on left, "What you get" pills on right */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6">
                
                {/* Left: Index & Giant Title (AnimatedTitle & ShowUpText identik dengan Profile Pengalaman Kerja) */}
                <div className="space-y-3 max-w-xl">
                  <div className="flex items-baseline gap-2.5">
                    <ShowUpText
                      delay={0.04}
                      as="span"
                      className="text-base sm:text-lg font-sans font-light text-neutral-400 select-none block"
                    >
                      [{item.number}]
                    </ShowUpText>
                    <AnimatedTitle
                      key={`${activeCategory}-${item.id}`}
                      text={item.title}
                      as="h2"
                      delay={0.08}
                      className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 font-sans leading-tight"
                    />
                  </div>
                  <ShowUpText
                    delay={0.14}
                    as="p"
                    className="text-sm sm:text-base text-neutral-600 leading-relaxed font-light font-sans"
                  >
                    {item.description}
                  </ShowUpText>
                </div>

                {/* Right: "What you get" Label + Deliverable Tag Pills (Bentuk kapsul pill dengan ShowUpText) */}
                <ShowUpText
                  delay={0.18}
                  as="div"
                  className="flex flex-col md:items-end gap-2.5 shrink-0"
                >
                  <span className="text-xs text-neutral-500 font-medium font-sans">
                    What you get
                  </span>
                  <div className="flex flex-wrap md:justify-end gap-2 max-w-md">
                    {item.whatYouGet.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-neutral-900/5 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-800 border border-neutral-200/90 shadow-2xs font-sans transition-colors hover:bg-neutral-900/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </ShowUpText>

              </div>

              {/* Link Akses Figma di atas card gambar pojok kanan (style Explore seperti Developer Showcase) */}
              {activeCategory === "uiux" && item.figmaUrl && (
                <div className="flex justify-end mb-2.5">
                  <a
                    href={item.figmaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex items-center gap-2 text-sm sm:text-base font-medium text-neutral-900 hover:text-blue-600 transition-colors cursor-pointer select-none font-sans"
                  >
                    <span className="underline underline-offset-4 decoration-neutral-300 group-hover/link:decoration-blue-600">
                      Explore {item.title} di Figma
                    </span>
                    <ArrowUpRight
                      size={17}
                      className="shrink-0 transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
                    />
                  </a>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  MAIN MEDIA CARD: Scroll Reveal Animation (Hanya sekali masuk, tanpa animasi keluar)
              ═══════════════════════════════════════════════════════════ */}
              <ScrollRevealDesignCard key={`${activeCategory}-${item.id}`} className="mt-1">
                {activeCategory === "typography" || item.previewType === "instagram-slider" ? (
                  <InstagramTypographySlider posts={item.carouselPosts || typographyPosts} />
                ) : item.previewType === "custom-image" && item.image ? (
                  <div className="relative w-full rounded-none overflow-hidden border-0 bg-[#f7f6f2] aspect-[16/10] sm:aspect-[16/9] group">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 75vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                ) : (
                  <div className="relative w-full rounded-none overflow-hidden border-0 bg-[#0d121c] text-white shadow-xl min-h-[360px] sm:min-h-0 sm:aspect-[16/9] flex flex-col justify-between p-4 sm:p-8 md:p-10 group">
                
                {/* Ambient Glow in Card Background */}
                <div className="absolute top-0 right-0 w-[450px] h-[350px] bg-blue-500/15 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-indigo-500/12 rounded-full blur-[110px] pointer-events-none" />
                <div className="absolute inset-0 opacity-[0.025] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

                {/* Top Bar of Media Mockup */}
                <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    <span className="text-[11px] font-sans text-white/50 ml-2 hidden sm:inline">
                      galleri.yo/design/{item.id}.figma
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] px-2.5 py-0.5 rounded-none bg-blue-500/20 text-blue-300 border border-blue-500/30 font-medium">
                      {item.badgeText}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-white/60">
                      <Figma size={14} className="text-white/80" />
                      <span className="hidden sm:inline">Figma Vector</span>
                    </div>
                  </div>
                </div>

                {/* Center Content Mockups */}
                <div className="relative z-10 my-auto py-3 sm:py-8 flex flex-col items-center justify-center text-center">
                  
                  {/* UI/UX Item 1: SaaS Booking Platform */}
                  {item.previewType === "saas-booking" && (
                    <div className="w-full max-w-2xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-xl p-4 sm:p-6 shadow-2xl space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3 text-left">
                        <div>
                          <span className="text-xs text-white/50">Proyek UI/UX Portofolio</span>
                          <h3 className="text-base sm:text-lg font-semibold text-white">
                            Interactive Graduation Booking Platform
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-none bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-medium">
                          Live Prototype
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-left">
                          <span className="text-[10px] text-white/50 block">Conversion Rate</span>
                          <span className="text-base sm:text-lg font-bold text-blue-400">+34.8%</span>
                        </div>
                        <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-left">
                          <span className="text-[10px] text-white/50 block">Booking Friction</span>
                          <span className="text-base sm:text-lg font-bold text-emerald-400">0.4s Tap</span>
                        </div>
                        <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-left">
                          <span className="text-[10px] text-white/50 block">User CSAT</span>
                          <span className="text-base sm:text-lg font-bold text-amber-300">4.95 / 5.0</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 text-xs text-white/50">
                        <span>Auto-Layout v5 • 8pt Spacing Grid • Variable Tokens</span>
                        <span className="text-blue-400 flex items-center gap-1 font-medium">
                          Inspect Component <ArrowUpRight size={12} />
                        </span>
                      </div>
                    </div>
                  )}

                  {/* UI/UX Item 2: Mobile Application Experience */}
                  {item.previewType === "mobile-app" && (
                    <div className="flex items-center justify-center gap-4 sm:gap-8 w-full max-w-lg">
                      {/* Left Phone Frame */}
                      <div className="w-40 sm:w-48 rounded-[28px] border-[3px] border-white/20 bg-neutral-900 p-2.5 shadow-2xl relative overflow-hidden">
                        <div className="w-12 h-3 bg-white/20 rounded-full mx-auto mb-2" />
                        <div className="space-y-2 text-left">
                          <div className="h-16 rounded-xl bg-blue-500/20 border border-blue-500/30 p-2 flex flex-col justify-between">
                            <span className="text-[9px] text-blue-300 font-semibold">Active Session</span>
                            <span className="text-xs font-bold text-white">Graduation Booking</span>
                          </div>
                          <div className="h-8 rounded-lg bg-white/5 border border-white/10" />
                          <div className="h-8 rounded-lg bg-white/5 border border-white/10" />
                        </div>
                      </div>

                      {/* Right Phone Frame */}
                      <div className="w-40 sm:w-48 rounded-[28px] border-[3px] border-white/20 bg-neutral-900 p-2.5 shadow-2xl relative overflow-hidden hidden sm:block">
                        <div className="w-12 h-3 bg-white/20 rounded-full mx-auto mb-2" />
                        <div className="space-y-2 text-left">
                          <div className="h-10 rounded-xl bg-white/5 border border-white/10 p-2 flex items-center justify-between">
                            <span className="text-[10px] text-white/70">Sync Status</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">Offline Ready</span>
                          </div>
                          <div className="h-14 rounded-xl bg-white/5 border border-white/10 p-2">
                            <span className="text-[9px] text-white/50 block">Gesture Haptics</span>
                            <span className="text-xs font-bold text-white">60 FPS Native</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* UI/UX Item 3: Modular Design System */}
                  {item.previewType === "design-system" && (
                    <div className="w-full max-w-2xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-xl p-3.5 sm:p-6 shadow-2xl space-y-3 sm:space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 sm:pb-3 text-left">
                        <div className="flex items-center gap-2">
                          <Component size={15} className="text-blue-400" />
                          <span className="text-xs sm:text-sm font-semibold text-white">Semantic Tokens &amp; Atoms</span>
                        </div>
                        <span className="text-[10px] sm:text-xs font-sans text-white/50">85 Active Variables</span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                        <div className="p-1.5 sm:p-2 rounded-lg bg-blue-600 text-left">
                          <span className="text-[9px] sm:text-[10px] text-white/80 block">Brand Primary</span>
                          <span className="text-[11px] sm:text-xs font-bold text-white">#0055bf</span>
                        </div>
                        <div className="p-1.5 sm:p-2 rounded-lg bg-neutral-900 border border-white/20 text-left">
                          <span className="text-[9px] sm:text-[10px] text-white/60 block">Dark Surface</span>
                          <span className="text-[11px] sm:text-xs font-bold text-white">#0d0d0d</span>
                        </div>
                        <div className="p-1.5 sm:p-2 rounded-lg bg-white text-neutral-900 text-left">
                          <span className="text-[9px] sm:text-[10px] text-neutral-500 block">Light Surface</span>
                          <span className="text-[11px] sm:text-xs font-bold text-neutral-950">#f7f6f2</span>
                        </div>
                        <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-600 text-left">
                          <span className="text-[9px] sm:text-[10px] text-white/80 block">Success Tone</span>
                          <span className="text-[11px] sm:text-xs font-bold text-white">#059669</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-1 text-[10px] sm:text-xs text-white/50 gap-1 text-left">
                        <span>Figma Variables &bull; Storybook &bull; Auto-Layout v5</span>
                        <span className="text-blue-400 flex items-center gap-1 font-medium">
                          WCAG AAA Certified
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Typography Item 1: Specimen */}
                  {item.previewType === "type-specimen" && (
                    <div className="w-full max-w-2xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-xl p-5 sm:p-7 shadow-2xl space-y-4 text-left">
                      <div className="border-b border-white/10 pb-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight font-sans">
                            Aa Bb Gg Yy
                          </span>
                          <span className="text-xs sm:text-sm font-sans text-white/50">
                            Host Grotesk 900
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-white/70 font-light mt-2 tracking-wide">
                          The quick brown fox jumps over the lazy dog &bull; 0123456789
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                          <div className="flex items-center justify-between text-[11px] text-white/50 mb-1">
                            <span>Display Weight</span>
                            <span className="font-sans font-semibold">Black 900</span>
                          </div>
                          <span className="text-sm font-black text-white tracking-tight block">
                            Editorial Headline
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                          <div className="flex items-center justify-between text-[11px] text-white/50 mb-1">
                            <span>Subheading Weight</span>
                            <span className="font-sans font-semibold">SemiBold 600</span>
                          </div>
                          <span className="text-sm font-semibold text-white/95 block">
                            Structured Clarity
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                          <div className="flex items-center justify-between text-[11px] text-white/50 mb-1">
                            <span>Body Text Weight</span>
                            <span className="font-sans font-semibold">Regular 400</span>
                          </div>
                          <span className="text-xs font-normal text-white/80 block">
                            High Legibility &amp; Fluid Leading
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                          <div className="flex items-center justify-between text-[11px] text-white/50 mb-1">
                            <span>Caption / Technical</span>
                            <span className="font-sans font-semibold">Light 300</span>
                          </div>
                          <span className="text-xs font-light text-white/70 block">
                            Modular Ratio 1.250 &bull; clamp()
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-white/60">
                        <span className="px-2 py-0.5 rounded-none bg-white/10 text-white/90">
                          Ligatures fi fl
                        </span>
                        <span className="px-2 py-0.5 rounded-none bg-white/10 text-white/90">
                          Tabular Numerals
                        </span>
                        <span className="px-2 py-0.5 rounded-none bg-white/10 text-white/90">
                          Kerning Pairs
                        </span>
                        <span className="px-2 py-0.5 rounded-none bg-white/10 text-white/90">
                          Editorial Spacing
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Typography Item 2: Fluid Scale */}
                  {item.previewType === "fluid-scale" && (
                    <div className="w-full max-w-2xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-xl p-5 sm:p-7 shadow-2xl space-y-4 text-left">
                      <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">Mathematical Type Scale</span>
                        <span className="text-xs font-mono text-emerald-400">Ratio 1.250 (Major Third)</span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between border-b border-white/5 pb-2">
                          <span className="text-2xl sm:text-3xl font-black text-white">Display Title</span>
                          <span className="text-xs text-white/50 font-mono">clamp(36px, 5vw, 64px)</span>
                        </div>
                        <div className="flex items-baseline justify-between border-b border-white/5 pb-2">
                          <span className="text-lg sm:text-xl font-bold text-white/90">Section Heading</span>
                          <span className="text-xs text-white/50 font-mono">clamp(22px, 3vw, 32px)</span>
                        </div>
                        <div className="flex items-baseline justify-between border-b border-white/5 pb-2">
                          <span className="text-sm sm:text-base font-normal text-white/80">Body Editorial Paragraph</span>
                          <span className="text-xs text-white/50 font-mono">clamp(15px, 1.2vw, 18px)</span>
                        </div>
                        <div className="flex items-baseline justify-between pt-1">
                          <span className="text-xs font-light text-white/60">Technical Metadata / Tag</span>
                          <span className="text-xs text-white/50 font-mono">clamp(11px, 0.9vw, 13px)</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Typography Item 3: Brand Monogram */}
                  {item.previewType === "brand-monogram" && (
                    <div className="w-full max-w-2xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-xl p-5 sm:p-7 shadow-2xl space-y-4 text-center">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3 text-left">
                        <span className="text-sm font-semibold text-white">Editorial Monogram &amp; Logotype</span>
                        <span className="text-xs text-blue-400 font-mono">1000 UPM Bézier Curves</span>
                      </div>

                      <div className="py-4 flex items-center justify-center gap-6 sm:gap-10">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-4xl sm:text-5xl font-black text-white shadow-xl">
                          gy.
                        </div>
                        <div className="text-left space-y-1">
                          <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">galleri.yo</h4>
                          <p className="text-xs text-white/60 font-light">Bespoke Editorial Character Design</p>
                          <span className="inline-block px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-mono border border-blue-500/30">
                            Custom Kerning Pairs
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-white/50 text-left">
                        <span>Digital Application • Print Collateral • Vector SVG</span>
                        <span className="text-white/80 font-medium">Production Ready</span>
                      </div>
                    </div>
                  )}

                </div>

                {/* Bottom Bar: Stats & Tools */}
                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 border-t border-white/10 pt-2.5 sm:pt-4 text-xs text-white/70">
                  <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                    {item.stats.map((st) => (
                      <div key={st.label} className="text-left">
                        <span className="text-white font-semibold text-xs sm:text-sm block">{st.value}</span>
                        <span className="text-[9px] sm:text-[10px] text-white/50">{st.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] sm:text-[11px] text-white/50">Tools:</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {item.tools.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-none bg-white/10 text-white/90 text-[10px] font-sans"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
              )}
              </ScrollRevealDesignCard>

            </article>
          ))}
        </main>

      </div>
    </div>
  )
}
