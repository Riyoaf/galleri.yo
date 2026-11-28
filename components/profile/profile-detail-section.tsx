"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent } from "framer-motion"
import { usePageTransition } from "@/components/page-transition"
import { AnimatedTitle, ShowUpText } from "@/components/animations/AnimatedTitle"
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Code2,
  Camera,
  Layers,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Linkedin,
  Github,
  Mail,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Phone,
  Globe,
  FileText,
} from "lucide-react"
import { LiquidGlassNavbar } from "@/components/navbar/liquid-glass-navbar"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { FooterSection } from "@/components/sections/footer-section"
import { useSiteData, ExperienceItem, getEmailComposeUrl } from "@/lib/use-site-data"

// Tools list requested by user
const tools = [
  {
    name: "Figma",
    category: "UI/UX & Product Design",
    level: "Advanced / Expert",
    desc: "Perancangan antarmuka pengguna (UI), user flow, interactive prototyping, dan standardisasi design system modern.",
    features: ["Component & Auto-layout", "High-fidelity Prototyping", "Design System", "Interactive Mockups"],
    gradient: "from-[#F24E1E]/10 via-[#A259FF]/5 to-transparent",
    badgeColor: "bg-[#F24E1E]/10 text-[#F24E1E] border-[#F24E1E]/20",
    iconImage: "/tools/figma.png",
    iconLetter: "Fg",
    iconBg: "bg-gradient-to-br from-[#F24E1E] to-[#A259FF]",
  },
  {
    name: "Adobe Photoshop",
    category: "Photo Manipulation & Retouch",
    level: "Advanced",
    desc: "Manipulasi foto digital, retouching kulit & detail potret halus, komposisi visual artistik, dan grafis promosi.",
    features: ["High-end Skin Retouch", "Digital Compositing", "Color Balance & Tone", "Key Visual Design"],
    gradient: "from-[#31A8FF]/10 via-[#001E36]/5 to-transparent",
    badgeColor: "bg-[#31A8FF]/10 text-[#0070BA] border-[#31A8FF]/20",
    iconImage: "/tools/photoshop.png",
    iconLetter: "Ps",
    iconBg: "bg-gradient-to-br from-[#001E36] to-[#31A8FF]",
  },
  {
    name: "Adobe Lightroom",
    category: "RAW Processing & Grading",
    level: "Expert / Signature",
    desc: "Pengolahan foto format RAW dalam volume besar, kurasi warna khas galleri.yo, tone curve master, dan konsistensi batch.",
    features: ["Signature Presets & Curves", "Color Calibration", "Dynamic Range Balance", "Fast Batch Processing"],
    gradient: "from-[#31A8FF]/10 via-[#00283A]/5 to-transparent",
    badgeColor: "bg-[#31A8FF]/10 text-[#0070BA] border-[#31A8FF]/20",
    iconImage: "/tools/lightroom.png",
    iconLetter: "Lr",
    iconBg: "bg-gradient-to-br from-[#00283A] to-[#31A8FF]",
  },
  {
    name: "Adobe Premiere Pro",
    category: "Cinematic Video Editing",
    level: "Advanced",
    desc: "Editing video profesional, perakitan timeline sinematik, color grading Lumetri, dan sinkronisasi audio untuk video berkesan.",
    features: ["Cinematic Sequencing", "Lumetri Color Grading", "Audio Balancing & SFX", "Multi-format Export"],
    gradient: "from-[#9999FF]/10 via-[#330066]/5 to-transparent",
    badgeColor: "bg-[#9999FF]/15 text-[#5C249C] border-[#9999FF]/30",
    iconImage: "/tools/premiere.png",
    iconLetter: "Pr",
    iconBg: "bg-gradient-to-br from-[#330066] to-[#9999FF]",
  },
  {
    name: "VS Code",
    category: "Web & Software Development",
    level: "Proficient",
    desc: "Lingkungan utama pengembangan web interaktif, slicing UI ke kode responsif menggunakan Next.js, React, Tailwind CSS, & TypeScript.",
    features: ["Next.js & React Apps", "Tailwind CSS Styling", "TypeScript & Git", "Clean Code Architecture"],
    gradient: "from-[#007ACC]/10 via-[#002952]/5 to-transparent",
    badgeColor: "bg-[#007ACC]/10 text-[#007ACC] border-[#007ACC]/20",
    iconImage: "/tools/vscode.png",
    iconLetter: "Vs",
    iconBg: "bg-gradient-to-br from-[#002952] to-[#007ACC]",
  },
  {
    name: "CapCut",
    category: "Short-form & Reels Video",
    level: "Expert",
    desc: "Produksi video cepat untuk Instagram Reels dan TikTok dengan transisi dinamis, penyesuaian tren audio, dan visual engaging.",
    features: ["Pacing & Beat-sync", "Trending Reels Layout", "Keyframe Animation", "Speed Ramping"],
    gradient: "from-emerald-500/10 via-teal-900/5 to-transparent",
    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
    iconImage: "/tools/capcut.png",
    iconLetter: "Cc",
    iconBg: "bg-gradient-to-br from-neutral-800 to-emerald-600",
  },
  {
    name: "Canva",
    category: "Fast Visual & Graphic Design",
    level: "Expert",
    desc: "Perancangan cepat untuk feed media sosial, deck presentasi, poster pengumuman, dan materi visual pemasaran yang rapi dan menarik.",
    features: ["Social Media Layouts", "Presentation Decks", "Marketing Banners", "Rapid Collateral Creation"],
    gradient: "from-[#00C4CC]/10 via-[#7D2AE8]/5 to-transparent",
    badgeColor: "bg-[#00C4CC]/10 text-[#009299] border-[#00C4CC]/20",
    iconImage: "/tools/canva.png",
    iconLetter: "Cv",
    iconBg: "bg-gradient-to-br from-[#00C4CC] to-[#7D2AE8]",
  },
]

const DEFAULT_EXPERIENCES = [
  {
    id: "exp-1",
    step: "01, 2024 - Sekarang",
    role: "Founder & Creative Visual Director",
    company: "galleri.yo Studio",
    period: "2024 - Sekarang",
    description:
      "Membangun dan memimpin studio visual galleri.yo di Bali. Berfokus pada fotografi wisuda personal, potret profesional bernilai estetika tinggi, dan visual branding. Mengelola seluruh alur kreasi mulai dari eksplorasi konsep kreatif, produksi lapangan, hingga kurasi color grading signature.",
    image: "/uploads/shot_1793986459853_edit_ps.jpg",
  },
  {
    id: "exp-2",
    step: "02, 2023 - 2024",
    role: "UI/UX & Interactive Web Designer",
    company: "Digital Media & Creative Lab",
    period: "2023 - 2024",
    description:
      "Merancang alur pengguna, prototyping interaktif tingkat tinggi, dan design system modern di Figma. Mengintegrasikan estetika visual ke dalam implementasi web modern menggunakan Next.js, React, dan Tailwind CSS dengan standar performa dan keindahan optimal.",
    image: "/uploads/shot_1793986337763_edit_kris_1.jpg",
  },
  {
    id: "exp-3",
    step: "03, 2022 - 2023",
    role: "Lead Event & Editorial Photographer",
    company: "Academic & Creative Projects",
    period: "2022 - 2023",
    description:
      "Mengarahkan dokumentasi visual untuk serangkaian acara yudisium, wisuda perguruan tinggi, serta kampanye profil mahasiswa di Universitas Udayana. Menghasilkan karya fotografi bercerita otentik dengan komposisi candid dan pencahayaan natural abadi.",
    image: "/uploads/shot_1793986632353_DITA_clear7.jpg",
  },
]

function CreatorGeometricEmblem({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 288 335"
      className={`w-full max-w-[240px] sm:max-w-[280px] md:max-w-[310px] h-auto drop-shadow-sm select-none transition-transform duration-500 group-hover:scale-105 ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="creatorBlueGrad" x1="0.3" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#0055bf" />
          <stop offset="35%" stopColor="#2563eb" />
          <stop offset="70%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#bfdbfe" />
        </linearGradient>
        <clipPath id="rightHalfClip">
          <rect x="144" y="0" width="200" height="400" />
        </clipPath>
      </defs>
      {/* 1. Full bottom black circle */}
      <circle cx="144" cy="218" r="103" fill="#000000" />
      {/* 2. Full top blue gradient circle (covers bottom circle on left) */}
      <circle cx="144" cy="115" r="103" fill="url(#creatorBlueGrad)" />
      {/* 3. Right half of bottom black circle (covers top circle on right) */}
      <circle cx="144" cy="218" r="103" fill="#000000" clipPath="url(#rightHalfClip)" />
    </svg>
  )
}

function ScrollRevealExperienceCard({
  image,
  alt,
  className = "",
}: {
  image: string
  alt: string
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Track scrolling progressively for each individual card (identik dengan ScrollRevealDesignCard di portofolio/design)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 98%", "start 55%"],
  })

  // Forward-only motion value: animasi berjalan sekali saat masuk viewport dan tidak pernah menutup kembali saat scroll naik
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

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest > maxProgress.get()) {
      maxProgress.set(latest)
    }
  })

  // Silky smooth spring interpolation
  const smoothProgress = useSpring(maxProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.0005,
  })

  // Clip-path reveals gradually from bottom to top:
  const clipPath = useTransform(
    smoothProgress,
    [0, 1],
    ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
  )

  // Gentle subtle translation, scale, and opacity matching /portfolio/design
  const cardY = useTransform(smoothProgress, [0, 1], ["5%", "0%"])
  const cardScale = useTransform(smoothProgress, [0, 1], [1.04, 1.0])
  const cardOpacity = useTransform(smoothProgress, [0, 0.2], [0.35, 1.0])
  const imageY = useTransform(smoothProgress, [0, 1], ["6%", "0%"])
  const imageScale = useTransform(smoothProgress, [0, 1], [1.08, 1.0])

  return (
    <div ref={containerRef} className="w-full">
      <motion.div
        style={{
          clipPath,
          y: cardY,
          scale: cardScale,
          opacity: cardOpacity,
        }}
        className={`relative w-full rounded-none overflow-hidden bg-neutral-200 shadow-sm hover:shadow-xl transition-shadow duration-500 group will-change-[clip-path,transform,opacity] ${className}`}
      >
        <motion.div
          style={{ y: imageY, scale: imageScale }}
          className="absolute inset-0 w-full h-[112%] -top-[6%]"
        >
          <Image
            src={image}
            alt={alt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover rounded-none group-hover:scale-105 transition-transform duration-700"
            quality={75}
          />
        </motion.div>
      </motion.div>
    </div>
  )
}

/**
 * Desktop Work Experience Text Card
 * Features Afterhours masked line-up for title & show-up motion for subtitles
 */
function ExperienceTextCard({
  exp,
}: {
  exp: ExperienceItem | (typeof DEFAULT_EXPERIENCES)[0]
  align?: "left" | "right"
}) {
  return (
    <div className="space-y-3 pt-1 text-left">
      {/* Step / Period Subtitle (e.g. 01, 2024 - Sekarang) */}
      <ShowUpText
        delay={0.05}
        as="span"
        className="text-xs sm:text-sm text-neutral-400 font-medium tracking-wide block font-sans"
      >
        {exp.step}
      </ShowUpText>

      {/* Role Title with Afterhours Masked Word-by-Word Slide Up */}
      <AnimatedTitle
        text={exp.role}
        as="h3"
        delay={0.08}
        className="text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-neutral-950 tracking-tight leading-tight sm:leading-[1.12]"
      />

      {/* Company Subtitle (e.g. galleri.yo Studio in blue) */}
      {exp.company && (
        <ShowUpText
          delay={0.12}
          as="p"
          className="text-sm sm:text-base text-blue-600 font-semibold tracking-wide font-sans"
        >
          {exp.company}
        </ShowUpText>
      )}

      {/* Narrative Description */}
      {exp.description && (
        <ShowUpText
          delay={0.16}
          as="p"
          className="text-sm sm:text-base text-neutral-600 leading-relaxed font-normal max-w-lg pt-2 mr-auto font-sans"
        >
          {exp.description}
        </ShowUpText>
      )}
    </div>
  )
}

/**
 * Mobile Work Experience Text Card
 * Stacked layout with synchronized show-up motion
 */
function MobileExperienceTextCard({
  exp,
}: {
  exp: ExperienceItem | (typeof DEFAULT_EXPERIENCES)[0]
}) {
  return (
    <div className="space-y-3.5 text-left">
      <ShowUpText
        delay={0.05}
        as="span"
        className="text-xs text-neutral-400 font-medium tracking-wide block font-sans"
      >
        {exp.step}
      </ShowUpText>

      <AnimatedTitle
        text={exp.role}
        as="h3"
        delay={0.08}
        className="text-lg sm:text-2xl font-bold text-neutral-950 tracking-tight leading-snug"
      />

      {exp.company && (
        <ShowUpText
          delay={0.12}
          as="p"
          className="text-xs text-blue-600 font-semibold font-sans"
        >
          {exp.company}
        </ShowUpText>
      )}

      <ScrollRevealExperienceCard
        image={exp.image}
        alt={exp.role}
        className="aspect-[16/11] my-3"
      />

      {exp.description && (
        <ShowUpText
          delay={0.16}
          as="p"
          className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal font-sans"
        >
          {exp.description}
        </ShowUpText>
      )}
    </div>
  )
}

export function ProfileDetailSection() {
  const router = useRouter()
  const { navigate } = usePageTransition()
  const { data } = useSiteData()
  const settings = data?.settings
  const experiences = data?.experiences && data.experiences.length > 0 ? data.experiences : DEFAULT_EXPERIENCES
  const toolsSectionRef = useRef<HTMLDivElement>(null)
  const toolsTrackRef = useRef<HTMLDivElement>(null)
  const [maxTranslate, setMaxTranslate] = useState(0)
  const [activeToolIndex, setActiveToolIndex] = useState(0)
  const [isDesktop, setIsDesktop] = useState(false)

  // Track responsive screen size for dual-mode behavior (touch swipe on mobile vs sticky pin on desktop)
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024)
    }
    checkDesktop()
    window.addEventListener("resize", checkDesktop)
    return () => window.removeEventListener("resize", checkDesktop)
  }, [])

  // Timeline scroll-linked blue line tracking & active node dots
  const timelineRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const [activeDots, setActiveDots] = useState<boolean[]>([])

  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ["start 70%", "end 75%"],
  })

  const smoothLineProgress = useSpring(timelineScroll, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  })

  useEffect(() => {
    const updateActiveDots = () => {
      if (!timelineRef.current) return
      const timelineHeight = timelineRef.current.offsetHeight
      const currentScrollVal = timelineScroll.get()
      const currentLineHeightPx = currentScrollVal * timelineHeight

      const newActive = itemRefs.current.map((itemEl, idx) => {
        if (!itemEl) return idx === 0 && currentScrollVal > 0.02
        const itemTop = itemEl.offsetTop
        return currentLineHeightPx >= itemTop - 30
      })

      setActiveDots(newActive)
    }

    const unsub = timelineScroll.on("change", updateActiveDots)
    window.addEventListener("resize", updateActiveDots)
    const t = setTimeout(updateActiveDots, 150)

    return () => {
      unsub()
      clearTimeout(t)
      window.removeEventListener("resize", updateActiveDots)
    }
  }, [timelineScroll, experiences.length])

  // Measure track width to determine exact horizontal travel distance for desktop sticky pin
  useEffect(() => {
    const updateTravel = () => {
      if (toolsTrackRef.current && window.innerWidth >= 1024) {
        const trackWidth = toolsTrackRef.current.scrollWidth
        const viewWidth = window.innerWidth
        const padding = 120
        const distance = Math.max(0, trackWidth - viewWidth + padding)
        setMaxTranslate(distance)
      } else {
        setMaxTranslate(0)
      }
    }

    updateTravel()
    const timer = setTimeout(updateTravel, 200)
    window.addEventListener("resize", updateTravel)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", updateTravel)
    }
  }, [])

  // Framer motion scroll-driven horizontal translation with hold buffer at end (Desktop only)
  const { scrollYProgress } = useScroll({
    target: toolsSectionRef,
    offset: ["start start", "end end"],
  })

  // Map 0 -> 0.78 to 0 -> -maxTranslate, and hold -maxTranslate from 0.78 -> 1.0
  // This guarantees the last card is fully visible and stationary before unpinning!
  const rawX = useTransform(scrollYProgress, [0, 0.78, 1], [0, -maxTranslate, -maxTranslate])
  const smoothX = useSpring(rawX, { stiffness: 160, damping: 28, restDelta: 0.5 })

  // Progress value for the liquid bar on desktop (maps [0..0.78] to [1/N .. 1] so Slide 1 always has active color)
  const minProgress = 1 / tools.length
  const barProgress = useTransform(scrollYProgress, [0, 0.78], [minProgress, 1], { clamp: true })

  // Listen to scroll progress on desktop to update active tool index for dots and counter
  useEffect(() => {
    if (!isDesktop) return
    return scrollYProgress.on("change", (latest) => {
      const progress = Math.min(1, Math.max(0, latest / 0.78))
      const idx = Math.min(tools.length - 1, Math.max(0, Math.round(progress * (tools.length - 1))))
      setActiveToolIndex(idx)
    })
  }, [scrollYProgress, isDesktop])

  // Mobile horizontal swipe track state & real-time continuous scroll listener
  const [mobileProgress, setMobileProgress] = useState(1 / tools.length)
  const isScrollTicking = useRef(false)

  const updateMobileScrollProgress = () => {
    if (!toolsTrackRef.current) return
    const track = toolsTrackRef.current
    const scrollLeft = track.scrollLeft
    const maxScroll = track.scrollWidth - track.clientWidth

    if (maxScroll > 0) {
      const rawRatio = Math.max(0, Math.min(1, scrollLeft / maxScroll))
      const minP = 1 / tools.length
      const progress = minP + rawRatio * (1 - minP)
      setMobileProgress(progress)

      // Find active tool card closest to viewport center
      const viewportCenter = scrollLeft + track.clientWidth / 2
      let closestIdx = 0
      let minDistance = Infinity

      const children = Array.from(track.children) as HTMLElement[]
      children.forEach((child, idx) => {
        const cardCenter = child.offsetLeft + child.offsetWidth / 2
        const dist = Math.abs(cardCenter - viewportCenter)
        if (dist < minDistance) {
          minDistance = dist
          closestIdx = idx
        }
      })

      setActiveToolIndex(closestIdx)
    } else {
      setMobileProgress((activeToolIndex + 1) / tools.length)
    }
  }

  const handleMobileScrollEvent = () => {
    if (isScrollTicking.current) return
    isScrollTicking.current = true
    requestAnimationFrame(() => {
      updateMobileScrollProgress()
      isScrollTicking.current = false
    })
  }

  // Attach native scroll listener with passive: true for high-frequency touch devices
  useEffect(() => {
    const track = toolsTrackRef.current
    if (!track || isDesktop) return

    track.addEventListener("scroll", handleMobileScrollEvent, { passive: true })
    updateMobileScrollProgress()

    return () => {
      track.removeEventListener("scroll", handleMobileScrollEvent)
    }
  }, [isDesktop])

  // Click handler to jump to a specific tool index (supports both desktop scroll and mobile track scroll)
  const scrollToToolIndex = (targetIndex: number) => {
    const clampedIndex = Math.max(0, Math.min(tools.length - 1, targetIndex))
    setActiveToolIndex(clampedIndex)
    setMobileProgress((clampedIndex + 1) / tools.length)

    if (isDesktop) {
      if (!toolsSectionRef.current) return
      const totalPinnedHeight = toolsSectionRef.current.offsetHeight - window.innerHeight
      if (totalPinnedHeight <= 0) return
      const targetScroll =
        toolsSectionRef.current.offsetTop +
        ((clampedIndex / (tools.length - 1)) * 0.78) * totalPinnedHeight
      window.scrollTo({ top: targetScroll, behavior: "smooth" })
    } else {
      if (!toolsTrackRef.current) return
      const cardEl = toolsTrackRef.current.children[clampedIndex] as HTMLElement
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
      }
    }
  }

  const handlePrevTool = () => {
    scrollToToolIndex(Math.max(0, activeToolIndex - 1))
  }

  const handleNextTool = () => {
    scrollToToolIndex(Math.min(tools.length - 1, activeToolIndex + 1))
  }

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-neutral-900 selection:bg-blue-500/20 selection:text-blue-900">
      {/* Floating Liquid Glass Top Navbar */}
      <LiquidGlassNavbar active="profile" />

      {/* Main Profile Hero Section - Full Half-Screen Split (50/50 Layout) */}
      <section className="relative w-full overflow-hidden bg-[#f7f6f2] border-b border-neutral-200/70 flex flex-col lg:h-[calc(100vh-85px)] lg:min-h-[560px] lg:max-h-[820px] justify-between">
        {/* Ambient subtle glow background in soft atmospheric tones */}
        <div className="absolute top-10 left-10 w-[520px] h-[520px] bg-blue-200/25 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-20 left-1/4 w-[450px] h-[450px] bg-amber-200/20 rounded-full blur-[130px] pointer-events-none" />

        {/* Main 2-Column Split: Exactly 50% Left & 50% Right Edge-to-Edge */}
        <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-2 items-stretch min-h-0">
          
          {/* LEFT COLUMN: Headline, Subheadline, Bio, Badges & Buttons */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center px-6 sm:px-10 lg:px-12 xl:px-16 py-6 sm:py-8 lg:py-6 space-y-4 sm:space-y-5 max-w-xl lg:max-w-none mx-auto lg:mx-0 w-full"
          >
            {/* Main Headline & Role */}
            <div className="space-y-2 sm:space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-[46px] xl:text-[54px] font-bold tracking-tight text-neutral-950 leading-[1.08]">
                I&apos;m Riyo{" "}
                <motion.span
                  className="inline-block origin-[70%_70%] select-none cursor-grab"
                  animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
                  transition={{ repeat: Infinity, repeatDelay: 2.2, duration: 1.8 }}
                >
                </motion.span>
                <span className="block mt-0.5 sm:mt-1 text-neutral-950 font-bold">
                  Photographer & Developer
                </span>
              </h1>

              {/* Narrative Bio with Show-Up entrance */}
              <ShowUpText
                delay={0.15}
                as="p"
                className="text-neutral-500 text-xs sm:text-sm lg:text-[14px] leading-relaxed max-w-lg font-normal pt-1 font-sans"
              >
                Halo! Saya adalah seorang visual creator dan teknologi antusias yang menggabungkan presisi rekayasa digital dengan kepekaan estetika visual. Melalui perpaduan desain interaksi (UI/UX), fotografi, dan pengembangan web modern, saya berdedikasi menciptakan karya yang fungsional, memikat, dan memiliki makna mendalam bagi penggunanya.
              </ShowUpText>
            </div>

            {/* Badges: Education, Location, Collaboration */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-neutral-200/80 text-neutral-800 text-xs font-medium shadow-xs">
                <GraduationCap size={13} className="text-[#0055bf]" />
                Universitas Udayana &bull; TI
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-neutral-200/80 text-neutral-800 text-xs font-medium shadow-xs">
                <MapPin size={13} className="text-[#0055bf]" />
                Denpasar, Bali &bull; Indonesia
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50/90 backdrop-blur-md border border-emerald-200/80 text-emerald-700 text-xs font-semibold shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Open to Collaborations
              </span>
            </div>

            {/* Action Buttons to Explore Portfolio & Studio */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate("/portfolio")}
                className="px-5 py-2.5 rounded-full bg-neutral-950 text-white font-medium text-xs sm:text-sm hover:bg-neutral-800 transition-all flex items-center gap-2 shadow-xs hover:scale-105"
              >
                <span>Lihat Galeri Karya</span>
                <ArrowUpRight size={14} />
              </button>
              <button
                onClick={() => navigate("/brand")}
                className="px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-md text-neutral-800 font-medium text-xs sm:text-sm border border-neutral-300/80 shadow-xs hover:bg-white transition-all hover:scale-105"
              >
                Eksplorasi Studio
              </button>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Full Half-Page Photo (Full Bleed Edge-to-Edge) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-[400px] sm:h-[480px] lg:h-full min-h-[380px] lg:min-h-0 bg-neutral-900 overflow-hidden group"
          >
            <img
              src="/hero-profile.jpg"
              alt="Riyo Andika Febriyan Studio Portrait"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            {/* Cinematic studio gradient vignette at bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />

            {/* Bottom Overlay Info on Photo */}
            <div className="absolute bottom-5 left-5 right-5 text-white z-10 pointer-events-none">
              <p className="text-lg sm:text-xl font-bold tracking-tight drop-shadow-md">
                Riyo Andika Febriyan
              </p>
              <p className="text-white/85 text-xs mt-0.5 flex items-center gap-1.5 font-medium drop-shadow-sm">
                <MapPin size={12} className="text-[#0055bf]" />
                Denpasar, Bali &bull; Indonesia
              </p>
            </div>
          </motion.div>
        </div>

        {/* BOTTOM CONTACT BAR */}
        <div className="flex-shrink-0 w-full border-t border-neutral-200/70 bg-[#f7f6f2] px-6 sm:px-10 lg:px-12 xl:px-16 py-3.5 sm:py-4">
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Left Contact Details with Logo Blue Outline Icons */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 sm:gap-10 text-neutral-800 text-xs sm:text-sm font-medium">
              {/* Email Item */}
              <a
                href={getEmailComposeUrl(settings?.email)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-neutral-800 hover:text-[#0055bf] transition-colors group font-medium"
              >
                <Mail size={18} className="text-[#0055bf] flex-shrink-0 group-hover:scale-110 transition-transform" />
                <span>{settings?.email || "riyoandika.febriyan@gmail.com"}</span>
              </a>

              {/* Phone / Contact Item */}
              <a
                href={`https://wa.me/${(settings?.whatsapp || "6281234567890").replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-neutral-800 hover:text-[#0055bf] transition-colors group font-medium"
              >
                <Phone size={18} className="text-[#0055bf] flex-shrink-0 group-hover:scale-110 transition-transform" />
                <span>{settings?.phone || "+62 812 3456 7890"}</span>
              </a>

              {/* Website Item */}
              <a
                href={settings?.website || "https://galleriyo.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-neutral-800 hover:text-[#0055bf] transition-colors group font-medium"
              >
                <Globe size={18} className="text-[#0055bf] flex-shrink-0 group-hover:scale-110 transition-transform" />
                <span>{settings?.website?.replace(/^https?:\/\//, "") || "www.galleriyo.com"}</span>
              </a>
            </div>

            {/* Right Social Circular Dark Badges */}
            <div className="flex items-center gap-2.5">
              {[
                { icon: Globe, href: settings?.website || "https://galleriyo.com", label: "Portofolio Website" },
                { icon: Linkedin, href: settings?.linkedin || "https://linkedin.com", label: "LinkedIn" },
                { icon: Instagram, href: settings?.instagram || "https://instagram.com/galleriyo", label: "Instagram" },
                { icon: Github, href: settings?.github || "https://github.com/riyoandika", label: "GitHub" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-neutral-900 text-white hover:bg-[#0055bf] flex items-center justify-center transition-all hover:scale-110 shadow-xs"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 2: STICKY HORIZONTAL SCROLL (DESKTOP) / NATIVE TOUCH SWIPE (MOBILE) */}
      <section
        ref={toolsSectionRef}
        className="relative h-auto py-8 sm:py-12 lg:py-0 lg:h-[280vh] bg-[#f7f6f2] border-t border-neutral-200/70"
        id="tools"
      >
        {/* Soft atmospheric ambient glow */}
        <div className="absolute top-1/4 left-1/3 w-[650px] h-[450px] bg-amber-200/20 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[650px] h-[450px] bg-blue-200/20 rounded-full blur-[150px] pointer-events-none" />

        {/* Viewport Container: Auto-height on mobile, sticky full-screen on desktop */}
        <div className="relative lg:sticky lg:top-0 lg:h-screen w-full flex flex-col justify-start lg:justify-center overflow-hidden py-2 sm:py-4 lg:py-8">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 space-y-3 sm:space-y-4">
            
            {/* Header of Tools Section */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
              <div>
                <AnimatedTitle
                  text="Tools yang Dikuasai"
                  className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 leading-tight"
                />
                <ShowUpText
                  delay={0.15}
                  as="p"
                  className="text-neutral-600 text-xs sm:text-sm max-w-2xl mt-1 font-light font-sans"
                >
                  Koleksi perangkat lunak andalan yang rutin saya gunakan dalam alur kerja kreatif mulai dari UI/UX design, fotografi &amp; color grading, video editing, hingga penulisan kode modern.
                </ShowUpText>
              </div>

              {/* Navigation Arrows & Jump Controls */}
              <div className="flex items-center gap-2.5 sm:gap-3 self-start sm:self-auto">
                <button
                  onClick={handlePrevTool}
                  disabled={activeToolIndex === 0}
                  aria-label="Previous software tool"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/75 hover:bg-white border border-white/90 shadow-sm flex items-center justify-center text-neutral-700 hover:text-neutral-900 disabled:opacity-35 disabled:cursor-not-allowed transition-all active:scale-95 backdrop-blur-md"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleNextTool}
                  disabled={activeToolIndex === tools.length - 1}
                  aria-label="Next software tool"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/75 hover:bg-white border border-white/90 shadow-sm flex items-center justify-center text-neutral-700 hover:text-neutral-900 disabled:opacity-35 disabled:cursor-not-allowed transition-all active:scale-95 backdrop-blur-md"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Sub-bar: Real-Time Liquid Progress Bar */}
            <div className="flex items-center justify-end gap-3 pt-0.5 sm:pt-1">
              <div className="flex items-center gap-3">
                <div className="w-28 sm:w-44 h-2 sm:h-2.5 rounded-full bg-neutral-200/90 overflow-hidden p-[2px] border border-neutral-300/80 backdrop-blur-sm relative shadow-inner">
                  <motion.div
                    style={
                      isDesktop
                        ? { scaleX: barProgress, transformOrigin: "left" }
                        : { transformOrigin: "left" }
                    }
                    animate={!isDesktop ? { scaleX: mobileProgress } : undefined}
                    transition={!isDesktop ? { type: "spring", stiffness: 350, damping: 30 } : undefined}
                    className="h-full w-full rounded-full bg-gradient-to-r from-blue-600 via-amber-500 via-purple-600 to-blue-600 animate-liquid-bar shadow-[0_0_10px_rgba(37,99,235,0.45)]"
                  />
                </div>
                <span className="text-[11px] sm:text-xs text-neutral-600 font-semibold font-mono tracking-wide">
                  {activeToolIndex + 1} / {tools.length}
                </span>
              </div>
            </div>

          </div>

          {/* Horizontal Track Container */}
          <div className="relative w-full overflow-hidden mt-3 sm:mt-5 pt-1 sm:pt-2 pb-2 sm:pb-3">
            <motion.div
              ref={toolsTrackRef}
              style={isDesktop ? { x: smoothX } : undefined}
              onScroll={!isDesktop ? handleMobileScrollEvent : undefined}
              className="flex items-stretch gap-4 sm:gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-4 sm:px-8 lg:pl-16 lg:pr-8 w-full lg:w-max pb-2 pt-1"
            >
              {tools.map((tool, idx) => {
                const isActive = idx === activeToolIndex
                return (
                  <motion.div
                    key={tool.name}
                    onClick={() => scrollToToolIndex(idx)}
                    className={`cursor-pointer shrink-0 snap-center w-[84vw] max-w-[310px] sm:w-[340px] md:w-[360px] rounded-3xl bg-white/70 backdrop-blur-xl border transition-all duration-300 p-5 sm:p-7 flex flex-col justify-between relative overflow-hidden group shadow-[0_10px_35px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] ${
                      isActive
                        ? "border-blue-500/60 ring-2 ring-blue-500/20 scale-[1.01] sm:scale-[1.02]"
                        : "border-white/80 hover:border-white hover:-translate-y-1"
                    }`}
                  >
                    {/* Subtle colorful gradient backdrop */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-40 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}
                    />

                    <div className="space-y-4 relative z-10">
                      {/* Tool icon & level badge */}
                      <div className="flex items-center justify-between">
                        <div className="w-13 h-13 rounded-2xl bg-white shadow-xs border border-neutral-200/70 p-2 flex items-center justify-center group-hover:scale-105 group-hover:shadow-md transition-all duration-300">
                          {tool.iconImage ? (
                            <img
                              src={tool.iconImage}
                              alt={tool.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div
                              className={`w-full h-full rounded-xl ${tool.iconBg} flex items-center justify-center text-white font-bold text-sm`}
                            >
                              {tool.iconLetter}
                            </div>
                          )}
                        </div>

                        <span
                          className={`text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border font-semibold shadow-xs bg-white/80 backdrop-blur-sm ${tool.badgeColor}`}
                        >
                          {tool.level}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">{tool.name}</h3>
                          {isActive && (
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 font-medium mt-0.5">{tool.category}</p>
                      </div>

                      <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                        {tool.desc}
                      </p>

                      {/* Highlights / Key Capabilities */}
                      <div className="pt-3 border-t border-black/5 space-y-2">
                        {tool.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-center gap-2 text-xs text-neutral-700 font-medium">
                            <CheckCircle2 size={13} className="text-blue-500 flex-shrink-0" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-3 border-t border-black/5 relative z-10 flex items-center justify-between text-[11px] text-neutral-400 font-medium">
                      <span>Software #{idx + 1} of {tools.length}</span>
                      <span className="text-neutral-700 font-semibold group-hover:text-blue-600 transition-colors">
                        Sering Digunakan
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>

          {/* Pagination Indicator Dots */}
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 mt-3 sm:mt-5 flex items-center justify-center">
            <div className="flex items-center gap-2">
              {tools.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => scrollToToolIndex(idx)}
                  aria-label={`Lihat software ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeToolIndex
                      ? "w-8 bg-neutral-900"
                      : "w-2 bg-neutral-300 hover:bg-neutral-400"
                  }`}
                />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 3: RIWAYAT PENGALAMAN KERJA (EXPERIENCE TIMELINE) - FULL SCREEN & SHARP EDGES */}
      <section
        id="experience"
        className="relative z-10 bg-[#f7f6f2] shadow-[0_25px_50px_rgba(0,0,0,0.12)] border-t border-neutral-200/70 pt-5 pb-10 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-24 px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24 overflow-hidden w-full"
      >
        {/* Soft atmospheric ambient glow */}
        <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] bg-blue-100/25 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-amber-100/20 rounded-full blur-[150px] pointer-events-none" />

        <div className="w-full relative z-10">
          
          {/* Section Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-12 pb-4 sm:pb-6 border-b border-neutral-200/60">
            <div>
              <AnimatedTitle
                text="Pengalaman Kerja"
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-neutral-950 leading-tight"
              />
            </div>

            <ShowUpText
              delay={0.2}
              as="p"
              className="text-xs sm:text-sm lg:text-[15px] text-neutral-500 max-w-md leading-relaxed font-normal font-sans"
            >
              Perjalanan profesional dan dedikasi berkarya dalam eksplorasi fotografi visual, desain interaksi UI/UX, dan perancangan produk kreatif.
            </ShowUpText>
          </div>

          {/* Central Timeline Layout - Full Width with Animated Blue Scroll Line */}
          <div ref={timelineRef} className="relative w-full">
            {/* Center Inactive Track Line for Desktop */}
            <div className="hidden lg:block absolute left-1/2 top-3 bottom-12 -translate-x-1/2 w-[2px] bg-neutral-300/60" />

            {/* Center Active Animated Blue Line */}
            <motion.div
              style={{ scaleY: smoothLineProgress, transformOrigin: "top" }}
              className="hidden lg:block absolute left-1/2 top-3 bottom-12 -translate-x-1/2 w-[2px] bg-blue-600 z-10 shadow-[0_0_8px_rgba(37,99,235,0.35)]"
            />

            {/* Left Inactive Track Line for Mobile / Tablet */}
            <div className="block lg:hidden absolute left-4 sm:left-6 top-3 bottom-12 w-[2px] bg-neutral-300/60" />

            {/* Left Active Animated Blue Line for Mobile */}
            <motion.div
              style={{ scaleY: smoothLineProgress, transformOrigin: "top" }}
              className="block lg:hidden absolute left-4 sm:left-6 top-3 bottom-12 w-[2px] bg-blue-600 z-10 shadow-[0_0_8px_rgba(37,99,235,0.35)]"
            />

            {/* Experience Items */}
            <div className="space-y-8 sm:space-y-16 lg:space-y-24">
              {experiences.map((exp, index) => {
                const isEven = index % 2 === 1
                const isDotActive = !!activeDots[index]

                return (
                  <div
                    key={exp.id || index}
                    ref={(el) => {
                      itemRefs.current[index] = el
                    }}
                    className="relative w-full"
                  >
                    {/* Desktop View: Alternating Zig-zag Grid */}
                    <div className="hidden lg:grid grid-cols-2 gap-10 lg:gap-14 xl:gap-20 items-start relative w-full">
                      
                      {/* Center Timeline Node Dot (Concentric Active Blue when line reaches, Gray when inactive) */}
                      <div className="absolute left-1/2 -translate-x-1/2 top-1.5 z-20 flex items-center justify-center pointer-events-none">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isDotActive
                              ? "bg-blue-500/25 scale-100 opacity-100"
                              : "bg-transparent scale-50 opacity-0"
                          }`}
                        >
                          <div
                            className={`w-3 h-3 rounded-full transition-all duration-300 ${
                              isDotActive
                                ? "bg-blue-600 shadow-sm ring-2 ring-[#f7f6f2]"
                                : "bg-neutral-300"
                            }`}
                          />
                        </div>
                        {!isDotActive && (
                          <div className="absolute w-2.5 h-2.5 rounded-full bg-neutral-300 border-2 border-[#f7f6f2] transition-colors" />
                        )}
                      </div>

                      {/* Left Column */}
                      {!isEven ? (
                        /* Odd Item: Text Content (Right-aligned to center line) with Show-Up Motion */
                        <div className="pr-6 lg:pr-10 xl:pr-14">
                          <ExperienceTextCard exp={exp} align="right" />
                        </div>
                      ) : (
                        /* Even Item: Proportionate Sharp Rectangle Photo Card with Progressive Bottom-to-Top Scroll Reveal */
                        <div className="pr-6 lg:pr-10 xl:pr-14">
                          <ScrollRevealExperienceCard
                            image={exp.image}
                            alt={exp.role}
                            className="h-[360px] sm:h-[430px] lg:h-[480px] xl:h-[530px] 2xl:h-[570px]"
                          />
                        </div>
                      )}

                      {/* Right Column */}
                      {!isEven ? (
                        /* Odd Item: Proportionate Sharp Rectangle Photo Card with Progressive Bottom-to-Top Scroll Reveal */
                        <div className="pl-6 lg:pl-10 xl:pl-14">
                          <ScrollRevealExperienceCard
                            image={exp.image}
                            alt={exp.role}
                            className="h-[360px] sm:h-[430px] lg:h-[480px] xl:h-[530px] 2xl:h-[570px]"
                          />
                        </div>
                      ) : (
                        /* Even Item: Text Content (Left-aligned from center line) with Show-Up Motion */
                        <div className="pl-6 lg:pl-10 xl:pl-14">
                          <ExperienceTextCard exp={exp} align="left" />
                        </div>
                      )}

                    </div>

                    {/* Mobile / Tablet View: Vertical Stacked Timeline */}
                    <div className="block lg:hidden pl-10 sm:pl-14 relative w-full">
                      {/* Left Timeline Node Dot */}
                      <div className="absolute left-4 sm:left-6 -translate-x-1/2 top-1.5 z-20 flex items-center justify-center pointer-events-none">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isDotActive
                              ? "bg-blue-500/25 scale-100 opacity-100"
                              : "bg-transparent scale-50 opacity-0"
                          }`}
                        >
                          <div
                            className={`w-3 h-3 rounded-full transition-all duration-300 ${
                              isDotActive
                                ? "bg-blue-600 shadow-sm ring-2 ring-[#f7f6f2]"
                                : "bg-neutral-300"
                            }`}
                          />
                        </div>
                        {!isDotActive && (
                          <div className="absolute w-2.5 h-2.5 rounded-full bg-neutral-300 border-2 border-[#f7f6f2] transition-colors" />
                        )}
                      </div>

                      {/* Mobile Experience Card with Show-Up Motion */}
                      <MobileExperienceTextCard exp={exp} />
                    </div>
                  </div>
                )
              })}
            </div>

          </div>

        </div>
      </section>

      {/* Halden-Inspired Galleri.yo Bottom Closing Section */}
      <FooterSection />

      {/* Floating Liquid Glass Scroll to Top Button */}
      <ScrollToTop />
    </div>
  )
}
