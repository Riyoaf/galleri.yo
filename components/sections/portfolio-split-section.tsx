"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Instagram,
  Github,
  Mail,
  Sparkles,
  Video,
} from "lucide-react"
import { LiquidGlassNavbar } from "@/components/navbar/liquid-glass-navbar"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { FooterSection } from "@/components/sections/footer-section"
import { useSiteData, SiteData, getEmailComposeUrl } from "@/lib/use-site-data"
import { usePageTransition } from "@/components/page-transition"
import { AnimatedTitle, ShowUpText } from "@/components/animations/AnimatedTitle"
import { DesignDisciplineShowcase } from "@/components/portfolio/design-discipline-showcase"
import { DeveloperDisciplineShowcase } from "@/components/portfolio/developer-discipline-showcase"

interface ProfileInfo {
  role: string
  bio: string
}

const DISCIPLINE_PROFILES: Record<string, ProfileInfo> = {
  fotografi: {
    role: "Photographer • galleri.yo",
    bio: "Fotografer & visual creator, berdedikasi mengabadikan momen wisuda otentik, potret personal, dan karya visual bernilai estetika abadi.",
  },
  design: {
    role: "UI/UX & Product Designer • galleri.yo",
    bio: "UI/UX & digital product designer, berfokus merancang antarmuka intuitif, sistem desain terstruktur, dan pengalaman visual editorial modern.",
  },
  developer: {
    role: "Full-Stack Software Engineer • galleri.yo",
    bio: "Software engineer & web architect, membangun platform web berkinerja tinggi, aplikasi responsif, dan solusi digital terintegrasi yang fungsional.",
  },
  videografi: {
    role: "Cinematographer & Video Creator • galleri.yo",
    bio: "Sinematografer & visual storyteller, memproduksi karya video sinematik, dokumenter emosional, dan visual komersial bernilai estetika tinggi.",
  },
  "all work": {
    role: "Multidisciplinary Visual Creator • galleri.yo",
    bio: "Eksplorasi karya lintas disiplin dari fotografi, videografi, perancangan desain antarmuka digital, hingga rekayasa perangkat lunak modern.",
  },
}

const getCategoryProfile = (category: string): ProfileInfo => {
  const key = (category || "").toLowerCase().trim()
  if (key === "videografer" || key === "videografi" || key === "video") {
    return DISCIPLINE_PROFILES.videografi
  }
  return DISCIPLINE_PROFILES[key] || DISCIPLINE_PROFILES.fotografi
}

interface PortfolioSplitSectionProps {
  initialData?: SiteData | null
  initialCategory?: string
  initialDiscipline?: "uiux" | "typography"
}

export function PortfolioSplitSection({
  initialData,
  initialCategory = "Fotografi",
  initialDiscipline,
}: PortfolioSplitSectionProps = {}) {
  const router = useRouter()
  const { navigate } = usePageTransition()
  const { data } = useSiteData(initialData)
  const heroSlides = data?.heroSlides || []
  const workCards = data?.portfolio || []
  const settings = data?.settings
  const CORE_DISCIPLINES = ["Fotografi", "Videografi", "Design", "Developer"]
  const rawCategories = data?.categories || []
  const extraCategories = rawCategories.filter(
    (c) =>
      !["all work", "view all", "all"].includes(c.toLowerCase()) &&
      !CORE_DISCIPLINES.some((core) => core.toLowerCase() === c.toLowerCase())
  )
  const categories = [...CORE_DISCIPLINES, ...extraCategories]

  // Left Slideshow state
  const [currentSlide, setCurrentSlide] = useState(0)

  // Filter state
  const [activeCategory, setActiveCategory] = useState(initialCategory)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  // Sync activeCategory when initialCategory prop changes (e.g. route navigation)
  useEffect(() => {
    setActiveCategory(initialCategory)
    setDropdownOpen(false)
  }, [initialCategory])

  // Sync activeCategory with browser Back/Forward (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase()
      if (path.includes("/portfolio/design")) {
        setActiveCategory("Design")
      } else if (path.includes("/portfolio/developer")) {
        setActiveCategory("Developer")
      } else if (path.includes("/portfolio/videografi")) {
        setActiveCategory("Videografi")
      } else {
        setActiveCategory("Fotografi")
      }
      setDropdownOpen(false)
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  // Close dropdown on click outside or Escape key
  useEffect(() => {
    if (!dropdownOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (!target || !target.closest('[data-dropdown="true"]')) {
        setDropdownOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [dropdownOpen])

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat)
    setDropdownOpen(false)
    if (typeof window !== "undefined") {
      const lower = cat.toLowerCase()
      if (lower === "design") {
        window.history.pushState(null, "", "/portfolio/design")
      } else if (lower === "developer") {
        window.history.pushState(null, "", "/portfolio/developer")
      } else if (lower === "videografi" || lower === "videografer") {
        window.history.pushState(null, "", "/portfolio/videografi")
      } else {
        window.history.pushState(null, "", "/portfolio")
      }
    }
  }

  const nextSlide = useCallback(() => {
    if (!heroSlides.length) return
    setCurrentSlide((c) => (c + 1) % heroSlides.length)
  }, [heroSlides.length])

  const prevSlide = useCallback(() => {
    if (!heroSlides.length) return
    setCurrentSlide((c) => (c - 1 + heroSlides.length) % heroSlides.length)
  }, [heroSlides.length])

  // Auto-advance slideshow
  useEffect(() => {
    if (heroSlides.length <= 1) return
    const timer = setTimeout(nextSlide, 6000)
    return () => clearTimeout(timer)
  }, [currentSlide, nextSlide, heroSlides.length])

  // Filter cards for photo/video view
  const filteredCards =
    activeCategory === "All Work"
      ? workCards
      : workCards.filter((card) => {
          const cardCat = (card.category || "").toLowerCase()
          const active = activeCategory.toLowerCase()
          if (cardCat === active) return true
          if (active === "fotografi") {
            return ![
              "videografi",
              "design",
              "developer",
              "typografi",
              "typography",
              "typhograpi & carousel",
              "typografi & carousel",
            ].includes(cardCat)
          }
          return false
        })

  const isDesignActive = activeCategory.toLowerCase() === "design"
  const isDeveloperActive = activeCategory.toLowerCase() === "developer"
  const isVideografiActive =
    activeCategory.toLowerCase() === "videografi" ||
    activeCategory.toLowerCase() === "videografer" ||
    activeCategory.toLowerCase() === "video"

  const currentProfile = getCategoryProfile(activeCategory)

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-neutral-900 selection:bg-blue-500/20 selection:text-blue-900">
      {/* Floating Liquid Glass Top Navbar */}
      <LiquidGlassNavbar active="portfolio" />

      {/* Main Split Section */}
      <section className="px-4 sm:px-6 lg:px-8 pt-2 pb-4 sm:pb-10 md:pb-16 relative z-10 bg-[#f7f6f2] shadow-[0_25px_50px_rgba(0,0,0,0.12)]" id="portfolio">
        <div className="max-w-[1400px] mx-auto">
          
          {/* ================================================================= */}
          {/* CASE 1, 2, 3: DESIGN / DEVELOPER / VIDEOGRAFI SHOWCASE            */}
          {/* Layout Memanjang Kanan-Kiri dengan Profile Card & Switcher Atas    */}
          {/* ================================================================= */}
          {isDesignActive || isDeveloperActive || isVideografiActive ? (
            <div className="pt-2 pb-0 sm:pb-6 flex flex-col gap-4 sm:gap-6">
              
              {/* ------------------------------------------------------------- */}
              {/* TOP ROW: Profile Bio Card & Social Links (Memanjang Kanan Kiri) */}
              {/* ------------------------------------------------------------- */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
                
                {/* Profile Bio Card (Left: 8 Cols on desktop, stretches horizontally) */}
                <div className="lg:col-span-8 bg-white/85 backdrop-blur-md rounded-3xl p-5 sm:p-6 sm:px-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                  {/* Header: Avatar + Name + Title */}
                  <div className="flex items-center gap-3.5 shrink-0">
                    <div className="relative w-14 h-14 rounded-full overflow-hidden ring-2 ring-white/90 shadow-md flex-shrink-0 bg-neutral-100">
                      <Image
                        src="/hero-profile.jpg"
                        alt="Riyo Andika Febriyan"
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h2 className="font-semibold text-neutral-900 text-base leading-tight">Riyo Andika Febriyan</h2>
                      <p className="text-neutral-500 text-xs font-medium">{currentProfile.role}</p>
                    </div>
                  </div>

                  {/* Bio text */}
                  <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed font-light font-sans max-w-xl">
                    {currentProfile.bio}
                  </p>
                </div>

                {/* Social Links Grid (Right: 4 Cols on desktop, 2x2 button grid) */}
                <div className="lg:col-span-4 grid grid-cols-2 gap-2">
                  {/* Instagram */}
                  <a
                    href={settings?.instagram || "https://instagram.com/galleriyo"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white/70 backdrop-blur-md rounded-2xl px-3.5 py-3 border border-white/80 flex items-center justify-between text-neutral-800 text-xs font-medium hover:bg-white shadow-xs transition-all group"
                  >
                    <span className="font-medium text-neutral-800">Instagram</span>
                    <Instagram size={15} className="text-neutral-500 group-hover:text-neutral-800 transition-colors" />
                  </a>

                  {/* GitHub */}
                  <a
                    href={settings?.github || "https://github.com/riyoandika"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white/70 backdrop-blur-md rounded-2xl px-3.5 py-3 border border-white/80 flex items-center justify-between text-neutral-800 text-xs font-medium hover:bg-white shadow-xs transition-all group"
                  >
                    <span className="font-medium text-neutral-800">GitHub</span>
                    <Github size={15} className="text-neutral-500 group-hover:text-neutral-800 transition-colors" />
                  </a>

                  {/* galleri.yo Studio */}
                  <button
                    onClick={() => navigate("/brand")}
                    className="bg-white/70 backdrop-blur-md rounded-2xl px-3.5 py-3 border border-white/80 flex items-center justify-between text-neutral-800 text-xs font-medium hover:bg-white shadow-xs transition-all group text-left cursor-pointer"
                  >
                    <span className="font-medium text-neutral-800">galleri.yo Studio</span>
                    <Sparkles size={15} className="text-blue-500 group-hover:scale-110 transition-transform" />
                  </button>

                  {/* Hubungi Kami */}
                  <a
                    href={getEmailComposeUrl(settings?.email)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-neutral-900 text-white rounded-2xl px-3.5 py-3 flex items-center justify-between text-xs font-medium hover:bg-neutral-800 shadow-sm transition-all"
                  >
                    <span className="font-medium">Hubungi Kami</span>
                    <Mail size={15} className="text-neutral-300" />
                  </a>
                </div>

              </div>

              {/* ------------------------------------------------------------- */}
              {/* SECTION HEADER & CATEGORY SWITCHER BAR                        */}
              {/* ("Koleksi Karya Pilihan" + Opsi Utama Dropdown)               */}
              {/* ------------------------------------------------------------- */}
              <div className="relative z-40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-neutral-300/80 px-1">
                <AnimatedTitle
                  text="Koleksi Karya Pilihan"
                  className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 leading-tight"
                />

                {/* Switcher Controls: Opsi Utama Dropdown */}
                <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                  {/* Category Dropdown (Opsi Utama) */}
                  <div className="relative" data-dropdown="true" data-no-contrast="true">
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((o) => !o)}
                      aria-haspopup="listbox"
                      aria-expanded={dropdownOpen}
                      className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-900 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-neutral-200/90 hover:bg-white transition-all shadow-xs cursor-pointer select-none"
                    >
                      <span>{activeCategory}</span>
                      <ChevronDown
                        size={14}
                        className={`text-neutral-700 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {dropdownOpen && (
                      <div
                        role="listbox"
                        className="absolute top-full left-0 sm:left-auto sm:right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-neutral-100 py-1.5 z-50 min-w-[160px] overflow-hidden"
                      >
                        {categories.map((cat) => (
                          <button
                            type="button"
                            key={cat}
                            role="option"
                            aria-selected={activeCategory === cat}
                            onClick={() => handleSelectCategory(cat)}
                            className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                              activeCategory === cat
                                ? "text-blue-600 font-semibold bg-blue-50/70"
                                : "text-neutral-700 hover:bg-neutral-50"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ------------------------------------------------------------- */}
              {/* MAIN SHOWCASE CONTENT (Design, Developer, or Videografi)      */}
              {/* ------------------------------------------------------------- */}
              {isDesignActive ? (
                <DesignDisciplineShowcase initialDiscipline={initialDiscipline} portfolioItems={workCards} />
              ) : isDeveloperActive ? (
                <DeveloperDisciplineShowcase portfolioItems={workCards} />
              ) : isVideografiActive ? (
                filteredCards.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-2">
                    {filteredCards.map((item, i) => (
                      <div
                        key={item.id || `${item.title}-${i}`}
                        className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer group bg-neutral-200 shadow-xs transition-transform duration-300 hover:-translate-y-1 hover:shadow-md will-change-transform"
                      >
                        <div className="absolute top-0 left-0 bg-[#f5f4f2] text-neutral-900 text-xs font-semibold px-3 py-1 rounded-br-2xl z-10 select-none shadow-xs">
                          {item.title}
                        </div>
                        <Image
                          src={item.src}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          loading={i < 6 ? "eager" : "lazy"}
                          quality={75}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3 pointer-events-none">
                          <span className="text-white text-[11px] font-medium tracking-wide">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 sm:py-28 flex flex-col items-center justify-center text-center px-4 rounded-3xl bg-white/40 border border-neutral-200/60 my-2 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white flex items-center justify-center text-neutral-400 mb-4 border border-neutral-200/80 shadow-xs">
                      <Video size={26} className="text-neutral-400 stroke-[1.5]" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-neutral-800 tracking-tight">
                      Konten Belum Tersedia
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-500 font-light max-w-md mt-1.5 leading-relaxed">
                      Koleksi karya videografi &amp; sinematografi sedang dalam tahap kurasi dan segera dipublikasikan.
                    </p>
                  </div>
                )
              ) : null}

            </div>
          ) : (
            /* =============================================================== */
            /* CASE 3: FOTOGRAFI / VIDEOGRAFI / ALL WORK PHOTO GRID            */
            /* =============================================================== */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              
              {/* ------------------------------------------------------------- */}
              {/* LEFT COLUMN: Sticky Hero Slideshow Card                       */}
              {/* ------------------------------------------------------------- */}
              <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24 z-20">
                <div className="relative w-full h-[400px] sm:h-[540px] lg:h-[calc(100vh-8rem)] max-h-[840px] rounded-3xl overflow-hidden shadow-sm bg-neutral-900 group">
                  {/* Preloaded Instant-Response Slides with GPU Opacity Crossfade */}
                  {heroSlides.map((slide, i) => {
                    const isActive = i === currentSlide
                    return (
                      <div
                        key={slide.id || i}
                        className={`absolute inset-0 transition-opacity duration-500 ease-in-out pointer-events-none ${
                          isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                        }`}
                      >
                        <Image
                          src={slide.src}
                          alt={slide.label || "Slide"}
                          fill
                          sizes="(max-width: 1024px) 100vw, 45vw"
                          className="object-cover"
                          priority={i < 2}
                          quality={80}
                        />
                        {/* Subtle Gradient Overlays */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/25" />
                        
                        {/* Location badge at bottom left */}
                        <div className="absolute bottom-12 left-5 z-10 text-white">
                          <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-medium tracking-wider uppercase border border-white/25 inline-block mb-1.5">
                            {slide.label}
                          </span>
                          <p className="text-white/80 text-xs font-medium tracking-wide">
                            {slide.location}
                          </p>
                        </div>
                      </div>
                    )
                  })}

                  {/* Left Arrow Button */}
                  {heroSlides.length > 1 && (
                    <button
                      onClick={prevSlide}
                      aria-label="Previous slide"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-80 group-hover:opacity-100 hover:bg-black/55 transition-all z-20"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}

                  {/* Right Arrow Button */}
                  {heroSlides.length > 1 && (
                    <button
                      onClick={nextSlide}
                      aria-label="Next slide"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-80 group-hover:opacity-100 hover:bg-black/55 transition-all z-20"
                    >
                      <ChevronRight size={20} />
                    </button>
                  )}

                  {/* Bottom Pagination Dots */}
                  {heroSlides.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
                      {heroSlides.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentSlide(i)}
                          aria-label={`Go to slide ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === currentSlide ? "w-5 bg-white" : "w-1.5 bg-white/45 hover:bg-white/70"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ------------------------------------------------------------- */}
              {/* RIGHT COLUMN: Profile Cards + Selected Work Grid              */}
              {/* (Scrolls Down naturally while left stays sticky)               */}
              {/* ------------------------------------------------------------- */}
              <div className="lg:col-span-7 xl:col-span-7 flex flex-col gap-4">

                {/* TOP ROW: Profile Info Card + Social Links Stack */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  
                  {/* Profile Bio Card (Left) - Transparent Glass */}
                  <div className="sm:col-span-8 bg-white/85 backdrop-blur-md rounded-3xl p-6 sm:p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80 flex flex-col justify-between gap-5">
                    {/* Header: Avatar + Name + Title */}
                    <div className="flex items-center gap-3.5">
                      <div className="relative w-14 h-14 rounded-full overflow-hidden ring-2 ring-white/90 shadow-md flex-shrink-0 bg-neutral-100">
                        <Image
                          src="/hero-profile.jpg"
                          alt="Riyo Andika Febriyan"
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h2 className="font-semibold text-neutral-900 text-base leading-tight">Riyo Andika Febriyan</h2>
                        <p className="text-neutral-500 text-xs font-medium">{currentProfile.role}</p>
                      </div>
                    </div>

                    {/* Bio text */}
                    <ShowUpText
                      key={currentProfile.bio}
                      delay={0.15}
                      as="p"
                      className="text-neutral-600 text-sm leading-relaxed font-light font-sans"
                    >
                      {currentProfile.bio}
                    </ShowUpText>
                  </div>

                  {/* Social Links Stack (Right) - Transparent Glass Cards */}
                  <div className="sm:col-span-4 flex flex-col gap-2">
                    {/* Instagram */}
                    <a
                      href={settings?.instagram || "https://instagram.com/galleriyo"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white/70 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/80 flex items-center justify-between text-neutral-800 text-xs font-medium hover:bg-white shadow-sm transition-all group"
                    >
                      <span className="font-medium text-neutral-800">Instagram</span>
                      <Instagram size={15} className="text-neutral-500 group-hover:text-neutral-800 transition-colors" />
                    </a>

                    {/* GitHub */}
                    <a
                      href={settings?.github || "https://github.com/riyoandika"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white/70 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/80 flex items-center justify-between text-neutral-800 text-xs font-medium hover:bg-white shadow-sm transition-all group"
                    >
                      <span className="font-medium text-neutral-800">GitHub</span>
                      <Github size={15} className="text-neutral-500 group-hover:text-neutral-800 transition-colors" />
                    </a>

                    {/* Brand Page Link */}
                    <button
                      onClick={() => navigate("/brand")}
                      className="bg-white/70 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/80 flex items-center justify-between text-neutral-800 text-xs font-medium hover:bg-white shadow-sm transition-all group text-left cursor-pointer"
                    >
                      <span className="font-medium text-neutral-800">galleri.yo Studio</span>
                      <Sparkles size={15} className="text-blue-500 group-hover:scale-110 transition-transform" />
                    </button>

                    {/* Contact Me Button */}
                    <a
                      href={getEmailComposeUrl(settings?.email)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-neutral-900 text-white rounded-2xl px-4 py-3 flex items-center justify-between text-xs font-medium hover:bg-neutral-800 shadow-md transition-all"
                    >
                      <span className="font-medium">Hubungi Kami</span>
                      <Mail size={15} className="text-neutral-300" />
                    </a>
                  </div>
                </div>

                {/* BOTTOM SECTION: Selected Work & Travel Grid */}
                <div className="flex flex-col gap-3.5 pt-2">
                  
                  {/* Header with Title + Filter Controls */}
                  <div className="relative z-40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 px-1 py-1">
                    <AnimatedTitle
                      text="Koleksi Karya Pilihan"
                      className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 leading-tight"
                    />

                    {/* Controls Group: Category Dropdown */}
                    <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
                      {/* Category Dropdown */}
                      <div className="relative" data-dropdown="true" data-no-contrast="true">
                        <button
                          type="button"
                          onClick={() => setDropdownOpen((o) => !o)}
                          aria-haspopup="listbox"
                          aria-expanded={dropdownOpen}
                          className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-900 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-neutral-200/90 hover:bg-white transition-all shadow-xs cursor-pointer select-none"
                        >
                          <span>{activeCategory}</span>
                          <ChevronDown
                            size={14}
                            className={`text-neutral-700 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                          />
                        </button>

                        {dropdownOpen && (
                          <div
                            role="listbox"
                            className="absolute top-full left-0 sm:left-auto sm:right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-neutral-100 py-1.5 z-50 min-w-[160px] overflow-hidden"
                          >
                            {categories.map((cat) => (
                              <button
                                type="button"
                                key={cat}
                                role="option"
                                aria-selected={activeCategory === cat}
                                onClick={() => handleSelectCategory(cat)}
                                className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                                  activeCategory === cat
                                    ? "text-blue-600 font-semibold bg-blue-50/70"
                                    : "text-neutral-700 hover:bg-neutral-50"
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 3-Column Work Photo Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {filteredCards.map((item, i) => (
                      <div
                        key={item.id || `${item.title}-${i}`}
                        style={{
                          contentVisibility: "auto",
                          containIntrinsicSize: "300px 400px",
                        }}
                        className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer group bg-neutral-200 shadow-xs transition-transform duration-300 hover:-translate-y-1 hover:shadow-md will-change-transform"
                      >
                        {/* Unique Top-Left Tab Notch Badge matching reference */}
                        <div className="absolute top-0 left-0 bg-[#f5f4f2] text-neutral-900 text-xs font-semibold px-3 py-1 rounded-br-2xl z-10 select-none shadow-xs">
                          {item.title}
                        </div>

                        {/* Photo */}
                        <Image
                          src={item.src}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          loading={i < 6 ? "eager" : "lazy"}
                          priority={i < 4}
                          quality={75}
                        />

                        {/* Subtle hover gradient and subtitle */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3 pointer-events-none">
                          <span className="text-white text-[11px] font-medium tracking-wide">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </section>

      {/* Halden-Inspired Galleri.yo Bottom Closing Section */}
      <FooterSection />

      {/* Floating Liquid Glass Scroll to Top Button */}
      <ScrollToTop />
    </div>
  )
}
