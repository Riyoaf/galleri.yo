"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { PortfolioItem } from "@/lib/use-site-data"

export interface DeveloperProjectItem {
  id: string
  letter: string
  number: string
  title: string
  description: string
  tags: string[]
  tools: string[]
  stats: { label: string; value: string }[]
  badgeText: string
  image: string
  alt: string
  githubUrl?: string
}

export const DEVELOPER_PROJECTS: DeveloperProjectItem[] = [
  {
    id: "fullstack-platform",
    letter: "A",
    number: "01",
    title: "Full-Stack Web Engineering",
    description:
      "Arsitektur platform web enterprise modern berbasis Next.js App Router, TypeScript, dan React 19. Mengintegrasikan server actions berkinerja tinggi, database PostgreSQL terdistribusi, dan autentikasi aman tanpa latensi.",
    tags: [
      "Next.js 15",
      "TypeScript",
      "React 19",
      "PostgreSQL",
      "Tailwind CSS",
      "Server Actions",
      "Redis Caching",
    ],
    tools: ["Next.js", "TypeScript", "Prisma", "Postgres", "Redis"],
    stats: [
      { label: "Core Web Vitals", value: "100/100" },
      { label: "Cold Start", value: "< 0.3s" },
      { label: "Uptime SLA", value: "99.99%" },
    ],
    badgeText: "Enterprise Web Architecture",
    image: "/developer/dev-platform.webp",
    alt: "Full-Stack Web Engineering planning desk and charts",
  },
  {
    id: "mobile-experience",
    letter: "B",
    number: "02",
    title: "Mobile Native & Cross-Platform",
    description:
      "Pengembangan aplikasi mobile kelas produksi untuk iOS & Android. Menghadirkan navigasi gestur ergonomis, haptik mikro responsif, sinkronisasi offline-first lokal, dan rendering antarmuka fluid 60-120 FPS.",
    tags: [
      "React Native",
      "SwiftUI",
      "Flutter",
      "Offline Sync",
      "Biometric Auth",
      "SQLite",
      "Expo EAS",
    ],
    tools: ["React Native", "SwiftUI", "Expo", "SQLite", "Lottie"],
    stats: [
      { label: "Frame Rate", value: "120 FPS" },
      { label: "Sync Engine", value: "Offline First" },
      { label: "App Bundle", value: "Optimum < 15MB" },
    ],
    badgeText: "iOS & Android Ecosystem",
    image: "/developer/dev-mobile.webp",
    alt: "Minimalist mobile and laptop developer workspace",
  },
  {
    id: "cloud-distributed",
    letter: "C",
    number: "03",
    title: "Cloud Infrastructure & Distributed API",
    description:
      "Perancangan sistem backend berskala tinggi dengan orkestrasi kontainer Docker & Kubernetes. Memproses antrian pesan asinkron, proteksi rate-limiting dinamis, dan konektivitas REST & GraphQL API berkecepatan tinggi.",
    tags: [
      "Cloud Infrastructure",
      "Kubernetes",
      "Docker",
      "GraphQL",
      "gRPC",
      "Kafka",
      "Microservices",
    ],
    tools: ["Docker", "Kubernetes", "AWS", "GraphQL", "gRPC"],
    stats: [
      { label: "Throughput", value: "50k req/s" },
      { label: "API Latency", value: "< 18ms" },
      { label: "Auto-Scale", value: "Multi-Region" },
    ],
    badgeText: "Distributed Backend & DevOps",
    image: "/developer/dev-cloud.webp",
    alt: "Cloud and digital products engineering workspace",
  },
  {
    id: "creative-webgl",
    letter: "D",
    number: "04",
    title: "Creative Interaction & WebGL Physics",
    description:
      "Eksplorasi pengalaman digital interaktif dengan grafis 3D real-time Three.js, shader kustom GLSL, interaksi gestur fisika dinamis via Framer Motion, serta animasi scroll cinematik yang memukau.",
    tags: [
      "Three.js",
      "WebGL",
      "GLSL Shaders",
      "Framer Motion",
      "Lenis Smooth Scroll",
      "Canvas 2D",
      "GSAP Physics",
    ],
    tools: ["Three.js", "GLSL", "Framer Motion", "Canvas", "WebAudio"],
    stats: [
      { label: "Physics Loop", value: "Smooth 60 FPS" },
      { label: "Shader Pass", value: "GPU Accelerated" },
      { label: "Interaction", value: "Touch & Cursor Physics" },
    ],
    badgeText: "Creative Coding & 3D Web",
    image: "/developer/dev-creative.webp",
    alt: "Glowing 3D motion ribbons and creative interaction graphics",
  },
]

// GSAP Power2 (Quadratic) Easing Functions
function easeInOutQuad(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
}

function easeOutQuad(x: number): number {
  return 1 - (1 - x) * (1 - x)
}

function easeInQuad(x: number): number {
  return x * x
}

export function DeveloperDisciplineShowcase({
  portfolioItems = [],
}: {
  portfolioItems?: PortfolioItem[]
} = {}) {
  const customDevProjects: DeveloperProjectItem[] = portfolioItems
    .filter((item) => (item.category || "").toLowerCase() === "developer")
    .map((item, i) => {
      const preset = DEVELOPER_PROJECTS.find((p) => p.id === item.id)
      return {
        id: item.id,
        letter: String.fromCharCode(65 + (i % 26)),
        number: String(i + 1).padStart(2, "0"),
        title: item.title,
        description: item.description || item.subtitle,
        tags:
          item.tags && item.tags.length > 0
            ? item.tags
            : preset?.tags || ["Web Engineering", "Custom Build"],
        tools: preset?.tools || ["Next.js", "TypeScript"],
        stats: preset?.stats || [
          { label: "Status", value: "Production" },
          { label: "Published", value: item.createdAt || "Terbaru" },
        ],
        badgeText: preset?.badgeText || "Portfolio Project",
        image: item.src,
        alt: item.title,
        githubUrl: item.githubUrl || undefined,
      }
    })

  const projects: DeveloperProjectItem[] =
    customDevProjects.length > 0 ? customDevProjects : DEVELOPER_PROJECTS

  const [activeIndex, setActiveIndex] = useState(0)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const photoRefs = useRef<(HTMLDivElement | null)[]>([])
  const zoomRefs = useRef<(HTMLDivElement | null)[]>([])
  const activeIndexRef = useRef(0)
  const animFrameRef = useRef<number | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)

      animFrameRef.current = requestAnimationFrame(() => {
        const vh = window.innerHeight
        // Halden trigger range: start at top 85% of viewport, end at top 35% of viewport
        const scrollStart = vh * 0.85
        const scrollEnd = vh * 0.35

        const n = projects.length

        // Calculate progress for each block (0 to 1)
        const progresses = projects.map((_, idx) => {
          if (idx === 0) return 1
          const el = itemRefs.current[idx]
          if (!el) return 0
          const rect = el.getBoundingClientRect()
          const raw = (scrollStart - rect.top) / (scrollStart - scrollEnd)
          return Math.max(0, Math.min(1, raw))
        })

        // Determine active index based on 50% threshold
        let newActive = 0
        for (let i = n - 1; i >= 0; i--) {
          if (i === 0 || progresses[i] >= 0.5) {
            newActive = i
            break
          }
        }

        if (newActive !== activeIndexRef.current) {
          activeIndexRef.current = newActive
          setActiveIndex(newActive)
        }

        // Apply Halden scrubbed clip-path curtain reveal & zoom to each layer
        for (let s = 0; s < n; s++) {
          const photoEl = photoRefs.current[s]
          const zoomEl = zoomRefs.current[s]
          if (!photoEl || !zoomEl) continue

          const incomingProgress = s > 0 ? progresses[s] : 1
          const outgoingProgress = s < n - 1 ? progresses[s + 1] : 0

          if (incomingProgress < 1) {
            // Incoming layer s: wipes in from bottom-left corner and zooms from 1.5 down to 1.0
            const pIn = easeInOutQuad(incomingProgress)
            const scaleIn = easeOutQuad(incomingProgress)
            const pct = (1 - pIn) * 100
            photoEl.style.clipPath = `inset(${pct.toFixed(2)}% 0% 0% ${pct.toFixed(2)}%)`
            zoomEl.style.transform = `scale(${(1.5 - 0.5 * scaleIn).toFixed(3)})`
          } else if (outgoingProgress > 0) {
            // Outgoing layer s: wipes out to top-right corner and zooms from 1.0 to 1.2
            const pOut = easeInOutQuad(outgoingProgress)
            const scaleOut = easeInQuad(outgoingProgress)
            const pct = pOut * 100
            photoEl.style.clipPath = `inset(0% ${pct.toFixed(2)}% ${pct.toFixed(2)}% 0%)`
            zoomEl.style.transform = `scale(${(1.0 + 0.2 * scaleOut).toFixed(3)})`
          } else {
            // Fully visible
            photoEl.style.clipPath = "inset(0% 0% 0% 0%)"
            zoomEl.style.transform = "scale(1)"
          }
        }
      })
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })
    handleScroll() // initial call

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [projects.length])

  // Smooth scroll to an item when clicked
  const scrollToItem = (idx: number) => {
    const el = itemRefs.current[idx]
    if (el) {
      const yOffset = -140
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: "smooth" })
    }
  }

  const currentProject = projects[activeIndex] || projects[0]

  return (
    <div className="w-full">
      {/* Container dengan 2-Kolom Split 50/50 (Setengah Halaman Penuh) */}
      <section
        aria-label="Developer Projects Showcase"
        className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-16"
      >
        {/* ================================================================= */}
        {/* LEFT COLUMN: Scrollable Project Descriptions (Setengah Halaman Kiri) */}
        {/* ================================================================= */}
        <div className="w-full flex flex-col pt-4 sm:pt-6 lg:py-12 pb-2 sm:pb-6 lg:pb-12 pr-0 lg:pr-6 xl:pr-10">
          {projects.map((project, idx) => {
            const isActive = activeIndex === idx

            return (
              <div
                key={project.id}
                id={project.id}
                ref={(el) => {
                  itemRefs.current[idx] = el
                }}
                className={`relative min-h-[50vh] sm:min-h-[55vh] lg:min-h-[75vh] flex flex-col justify-center items-start gap-4 sm:gap-5 ${
                  idx === projects.length - 1
                    ? "pt-8 sm:pt-12 lg:pt-16 pb-4 sm:pb-8 lg:pb-16"
                    : "py-8 sm:py-12 lg:py-16"
                } transition-opacity duration-500 ${
                  isActive ? "opacity-100" : "opacity-35 hover:opacity-75"
                }`}
              >
                {/* Garis batas horizontal pemisah antar item (seperti di referensi) */}
                {idx > 0 && (
                  <div className="absolute inset-x-0 top-0 h-px bg-neutral-300/80" />
                )}

                {/* Index Angka: [01], [02], [03], [04] (Font sans light serasi dengan design showcase) */}
                <span className="text-base sm:text-lg font-sans font-light text-neutral-400 select-none block">
                  [{project.number}]
                </span>

                {/* Title */}
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 font-sans leading-tight">
                  {project.title}
                </h3>

                {/* Description */}
                <p className="text-base sm:text-lg text-neutral-600 font-light leading-relaxed max-w-xl font-sans">
                  {project.description}
                </p>

                {/* Pill Badges (Pills bulat halus seperti di referensi Halden) */}
                <ul className="flex flex-wrap gap-2 pt-1">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-neutral-900/5 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-800 border border-neutral-200/90 shadow-2xs font-sans"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                {/* Action Link with Arrow */}
                <div className="pt-2">
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link inline-flex items-center gap-2 text-base sm:text-lg font-medium text-neutral-900 hover:text-blue-600 transition-colors cursor-pointer select-none"
                    >
                      <span className="underline underline-offset-4 decoration-neutral-300 group-hover/link:decoration-blue-600">
                        Explore {project.title}
                      </span>
                      <ArrowUpRight
                        size={18}
                        className="transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
                      />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToItem(idx)}
                      className="group/link inline-flex items-center gap-2 text-base sm:text-lg font-medium text-neutral-900 hover:text-blue-600 transition-colors cursor-pointer select-none"
                    >
                      <span className="underline underline-offset-4 decoration-neutral-300 group-hover/link:decoration-blue-600">
                        Explore {project.title}
                      </span>
                      <ArrowUpRight
                        size={18}
                        className="transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
                      />
                    </button>
                  )}
                </div>

                {/* MOBILE / TABLET INLINE IMAGE CARD (< lg) - Clean tanpa outline & shadow */}
                <div className="block lg:hidden w-full relative aspect-[4/5] sm:aspect-[4/3] rounded-none overflow-hidden shadow-none border-0 mt-6 bg-[#f7f6f2]">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    quality={90}
                    className="object-cover"
                  />
                </div>

              </div>
            )
          })}
        </div>

        {/* ================================================================= */}
        {/* RIGHT COLUMN: Desktop Sticky Photo Card (Setengah Halaman Kanan)   */}
        {/* Halden Scrubbed Clip-Path Curtain Reveal & Zoom Animation         */}
        {/* ================================================================= */}
        <div className="hidden lg:block w-full">
          <figure className="sticky top-20 xl:top-24 flex flex-col justify-start items-end py-6 h-fit w-full">
            
            {/* Card Proporsional Ramping Halden: max-w-[480px] xl:max-w-[520px] h-[66vh] xl:h-[72vh] */}
            {/* Background warna halaman #f7f6f2 tanpa outline dan tanpa shadow */}
            <div className="relative w-full max-w-[480px] xl:max-w-[520px] h-[66vh] xl:h-[72vh] min-h-[500px] max-h-[760px] overflow-hidden rounded-none shadow-none border-0 bg-[#f7f6f2]">
              {projects.map((project, idx) => (
                <div
                  key={project.id}
                  ref={(el) => {
                    photoRefs.current[idx] = el
                  }}
                  className={`absolute inset-0 w-full h-full overflow-hidden will-change-[clip-path] pointer-events-none ${
                    idx === 0
                      ? "[clip-path:inset(0%_0%_0%_0%)]"
                      : "[clip-path:inset(100%_0%_0%_100%)]"
                  }`}
                  style={{ zIndex: idx }}
                >
                  <div
                    ref={(el) => {
                      zoomRefs.current[idx] = el
                    }}
                    className="absolute inset-0 w-full h-full will-change-transform"
                    style={{
                      transformOrigin: "100% 100%",
                      transform: idx === 0 ? "scale(1)" : "scale(1.5)",
                    }}
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 1280px) 45vw, 520px"
                      quality={90}
                      className="object-cover"
                      priority={idx === 0}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Figcaption below card: Title on left, Index counter on right */}
            <figcaption className="flex w-full max-w-[480px] xl:max-w-[520px] items-center justify-between gap-6 pt-3.5 text-xs sm:text-sm text-neutral-500 font-medium select-none">
              <span className="text-neutral-900 font-medium font-sans">
                {currentProject.title}
              </span>
              <span className="font-sans font-light text-neutral-500 tabular-nums">
                {currentProject.number} / {projects[projects.length - 1].number}
              </span>
            </figcaption>

          </figure>
        </div>

      </section>
    </div>
  )
}
