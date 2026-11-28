"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, ExternalLink } from "lucide-react"
import { useSiteData } from "@/lib/use-site-data"
import { usePageTransition } from "@/components/page-transition"

interface LiquidGlassNavbarProps {
  active?: "home" | "portfolio" | "brand" | "profile" | "design"
}

export function LiquidGlassNavbar({ active = "home" }: LiquidGlassNavbarProps) {
  const router = useRouter()
  const { navigate } = usePageTransition()
  const { data } = useSiteData()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Hover indicator state for cursor-tracking animation
  const [hoveredTab, setHoveredTab] = useState<string | null>(null)
  const [isTalkHovered, setIsTalkHovered] = useState(false)

  // Scroll hide / show state
  const [visible, setVisible] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const prevScrollY = useRef(0)
  const accumulatedDown = useRef(0)
  const accumulatedUp = useRef(0)

  const waNumber = data?.settings?.whatsapp || "6281234567890"
  const waMsg = encodeURIComponent(
    data?.settings?.whatsappMessage || "Halo galleri.yo, saya tertarik untuk booking sesi foto"
  )
  const waUrl = `https://wa.me/${waNumber.replace(/[^0-9]/g, "")}?text=${waMsg}`

  const navLinks = [
    { label: "Portofolio", href: "/portfolio", id: "portfolio" },
    { label: "Tentang Brand", href: "/brand", id: "brand" },
    { label: "Profil Kreator", href: "/profile", id: "profile" },
  ]

  // The tab that currently has the blue highlight pill (hovered tab takes priority, else active tab)
  const highlightedTab = hoveredTab ?? (active !== "home" ? active : null)

  // Hide on scroll down only after deliberate scroll past hero, show immediately on scroll up
  useEffect(() => {
    prevScrollY.current = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const delta = currentScrollY - prevScrollY.current

      // Detect whether user has scrolled past top
      const pastTop = currentScrollY > 15
      setIsScrolled((prev) => (prev !== pastTop ? pastTop : prev))

      // Safe zone: always visible anywhere in the top 380px (hero exploration zone)
      if (currentScrollY <= 380) {
        setVisible(true)
        accumulatedDown.current = 0
        accumulatedUp.current = 0
      } else if (delta > 0) {
        // Scrolling down past the hero zone: accumulate distance & reset up accumulator
        accumulatedUp.current = 0
        accumulatedDown.current += delta
        if (accumulatedDown.current > 80 && currentScrollY > 420) {
          setVisible(false)
          setMenuOpen(false)
        }
      } else if (delta < 0) {
        // Scrolling up (works even with small per-frame Lenis smooth scroll deltas):
        // Accumulate upward distance and reveal immediately after 4px upward scroll
        accumulatedDown.current = 0
        accumulatedUp.current += Math.abs(delta)
        if (accumulatedUp.current > 4) {
          setVisible(true)
        }
      }

      prevScrollY.current = currentScrollY
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [menuOpen])

  const handleNavigate = (href: string) => {
    setMenuOpen(false)
    navigate(href)
  }

  return (
    <header
      data-navbar="true"
      className={`sticky top-0 z-50 w-full px-4 sm:px-8 lg:px-12 pt-3 sm:pt-4 pb-2 sm:pb-2.5 flex items-center justify-between select-none transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
        visible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "-translate-y-full opacity-0 pointer-events-none"
      } ${
        isScrolled
          ? "bg-[#f7f6f2]/55 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-b border-black/[0.03]"
          : "bg-transparent backdrop-blur-[2px]"
      }`}
    >
      {/* ── LEFT: Brand Logo Icon + Brand Typography ── */}
      <div className="flex items-center">
        <button
          onClick={() => handleNavigate("/")}
          className="group flex items-center gap-2 sm:gap-3 focus:outline-none cursor-pointer"
          aria-label="Kembali ke Beranda galleri.yo"
          title="galleri.yo"
        >
          {/* Logo Brand Icon Badge */}
          <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl sm:rounded-2xl bg-white border border-neutral-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.06),inset_0_1px_1px_rgba(255,255,255,1)] flex items-center justify-center p-1.5 sm:p-2 transition-transform duration-300 group-hover:scale-105 flex-shrink-0">
            <Image
              src="/logo-icon.png"
              alt="galleri.yo logo"
              width={26}
              height={26}
              className="w-full h-full object-contain filter drop-shadow-xs"
              priority
            />
          </div>

          {/* Brand Name */}
          <span className="font-bold text-base sm:text-xl md:text-[22px] tracking-tight text-neutral-950 group-hover:text-neutral-700 transition-colors">
            galleri<span className="text-neutral-400 font-normal">.yo</span>
          </span>
        </button>
      </div>

      {/* ── CENTER: Halden-Style Black Capsule Pill Menu (Refined Size & Cursor-Tracking Hover Animation) ── */}
      <nav
        aria-label="Navigasi Utama"
        onMouseLeave={() => setHoveredTab(null)}
        className="hidden md:flex items-center bg-[#0d0d0d] text-white rounded-full p-1.5 sm:p-2 border border-white/10 shadow-[0_10px_28px_rgba(0,0,0,0.22)] relative"
      >
        {navLinks.map((link) => {
          const isHighlighted = highlightedTab === link.id
          return (
            <button
              key={link.id}
              onClick={() => handleNavigate(link.href)}
              onMouseEnter={() => setHoveredTab(link.id)}
              className="relative px-4.5 sm:px-5.5 py-2 sm:py-2 text-[14px] sm:text-[14.5px] md:text-[15px] font-medium rounded-full transition-colors cursor-pointer select-none"
            >
              {/* Sliding Pill Highlight: animates & follows the cursor smoothly */}
              {isHighlighted && (
                <motion.div
                  layoutId="navbar-pill-highlight"
                  className="absolute inset-0 rounded-full bg-[#0055bf] z-0 shadow-sm"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              )}

              {/* Text label */}
              <span
                className={`relative z-10 transition-colors duration-200 ${
                  isHighlighted ? "text-white font-semibold" : "text-white/70 hover:text-white"
                }`}
              >
                {link.label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* ── RIGHT: Action Buttons (··· Options + Let's Talk CTA with Cursor Color Animation) ── */}
      <div ref={menuRef} className="relative flex items-center gap-2.5 sm:gap-3">
        {/* Three dots / Options circular button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu Opsi"
          className="w-9.5 h-9.5 sm:w-10 sm:h-10 md:w-10.5 md:h-10.5 rounded-full border border-neutral-300/80 bg-white/75 hover:bg-white backdrop-blur-md flex items-center justify-center text-neutral-800 hover:border-neutral-400 transition-all shadow-xs cursor-pointer active:scale-95"
          title="Menu Navigasi"
        >
          <span className="tracking-widest text-xs sm:text-sm font-bold leading-none select-none">···</span>
        </button>

        {/* CTA "Let's Talk" Button with Colored Cursor Hover Animation */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setIsTalkHovered(true)}
          onMouseLeave={() => setIsTalkHovered(false)}
          className="relative group inline-flex items-center gap-2 sm:gap-2.5 pl-3.5 sm:pl-5 pr-1.5 sm:pr-2 py-1.5 sm:py-2 rounded-full overflow-hidden transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.18)] hover:shadow-[0_6px_22px_rgba(0,85,191,0.38)] active:scale-95 cursor-pointer text-xs sm:text-[14px] font-semibold select-none"
          title="Hubungi Kami via WhatsApp"
        >
          {/* Base black background */}
          <div className="absolute inset-0 bg-[#0d0d0d] transition-colors duration-300" />

          {/* Animated colored hover fill: lights up with vibrant blue when cursor is directed to it */}
          <motion.div
            initial={false}
            animate={{
              opacity: isTalkHovered ? 1 : 0,
              scale: isTalkHovered ? 1 : 0.94,
            }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 bg-[#0055bf] rounded-full pointer-events-none"
          />

          {/* Text Label */}
          <span className="relative z-10 text-white transition-colors duration-200">
            Let&apos;s Talk
          </span>

          {/* Arrow Circle */}
          <div className="relative z-10 w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-full bg-white/15 group-hover:bg-white text-white group-hover:text-[#0055bf] flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:translate-x-0.5 shadow-xs">
            <ArrowRight size={13} strokeWidth={2.5} />
          </div>
        </a>

        {/* Dropdown Card for "···" (Desktop & Mobile) */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ duration: 0.16 }}
              className="absolute top-full right-0 mt-3 w-64 sm:w-72 rounded-2xl bg-white/95 backdrop-blur-2xl border border-neutral-200/90 shadow-[0_18px_40px_rgba(0,0,0,0.14)] p-2.5 z-50 flex flex-col gap-1.5"
            >
              <div className="px-3.5 py-1 text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Menu Cepat
              </div>
              <button
                onClick={() => handleNavigate("/")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between cursor-pointer ${
                  active === "home"
                    ? "bg-neutral-100 text-neutral-950 font-semibold"
                    : "text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <span>Beranda</span>
                {active === "home" && <span className="w-1.5 h-1.5 rounded-full bg-[#0055bf]" />}
              </button>
              {navLinks.map((link) => {
                const isActive = active === link.id
                return (
                  <button
                    key={link.id}
                    onClick={() => handleNavigate(link.href)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between cursor-pointer ${
                      isActive
                        ? "bg-neutral-100 text-neutral-950 font-semibold"
                        : "text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#0055bf]" />}
                  </button>
                )
              })}
              <div className="h-[1px] bg-neutral-100 my-1" />
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#0055bf] hover:bg-blue-50 transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Booking Sesi Foto</span>
                <ExternalLink size={13} />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
