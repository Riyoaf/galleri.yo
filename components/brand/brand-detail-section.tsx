"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, useScroll, useSpring } from "framer-motion"
import {
  Camera,
  Video,
  Palette,
  Instagram,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react"
import { LiquidGlassNavbar } from "@/components/navbar/liquid-glass-navbar"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { FooterSection } from "@/components/sections/footer-section"
import { TypewriterText } from "@/components/ui/typewriter-text"
import { usePageTransition } from "@/components/page-transition"
import { AnimatedTitle, ShowUpText } from "@/components/animations/AnimatedTitle"

const brandServices = [
  {
    icon: Camera,
    title: "Photography",
    badge: "Layanan Utama",
    desc: "Menangkap momen istimewa wisuda, sesi editorial, portrait personal, hingga intimate event dengan pencahayaan presisi dan framing estetik.",
    features: [
      "Wisuda & Graduation Session",
      "Editorial & Personal Portrait",
      "Couple & Pre-wedding",
      "Event & Celebration Documentation",
    ],
    accent: "from-blue-500/15 to-sky-400/10",
    borderAccent: "hover:border-blue-400/60",
    iconColor: "text-blue-600 bg-blue-50 border-blue-100",
  },
  {
    icon: Video,
    title: "Videography",
    badge: "Cinematic Reel",
    desc: "Produksi visual gerak dinamis dengan alur cerita sinematik yang emosional, dirancang untuk reels, kenangan abadi, dan publikasi digital.",
    features: [
      "Cinematic Graduation Highlight",
      "Short-form Social Reels & TikTok",
      "Story-driven Event Aftermovies",
      "Creative Motion Storytelling",
    ],
    accent: "from-indigo-500/15 to-blue-400/10",
    borderAccent: "hover:border-indigo-400/60",
    iconColor: "text-indigo-600 bg-indigo-50 border-indigo-100",
  },
  {
    icon: Palette,
    title: "Photo & Color Editing",
    badge: "High-End Grading",
    desc: "Sentuhan pasca-produksi profesional dengan color grading khas galleri.yo—harmoni warna bersih, tone mood elegan, dan tekstur natural yang terjaga.",
    features: [
      "Signature Color Grading & Moods",
      "Detail & Skin Retouching Halus",
      "Lighting & Tone Balancing",
      "High-Resolution Print Delivery",
    ],
    accent: "from-violet-500/15 to-cyan-400/10",
    borderAccent: "hover:border-cyan-400/60",
    iconColor: "text-cyan-600 bg-cyan-50 border-cyan-100",
  },
]

const brandStats = [
  { value: "Feb 2026", label: "Tahun Berdiri", sub: "Lahir dari dedikasi visual" },
  { value: "100%", label: "Komitmen Kualitas", sub: "Presisi di setiap frame" },
  { value: "3+", label: "Layanan Kreatif", sub: "Foto, Video & Post-Processing" },
  { value: "Estetik", label: "Filosofi Tone", sub: "Modern, elegan & abadi" },
]

const coreValues = [
  {
    number: "01",
    label: "Filosofi Momen",
    title: "Emosi Otentik",
    tag: "Ekspresi Alami & Hangat",
    desc: "Kami tidak sekadar mengarahkan pose kaku, tetapi menangkap tawa, haru, dan kehangatan alami yang sesungguhnya.",
  },
  {
    number: "02",
    label: "Karakter Visual",
    title: "Tone & Warna Khas",
    tag: "Signature Color Grading",
    desc: "Formula pewarnaan yang diracik khusus agar setiap foto memiliki signature elegan, kontras lembut, dan tak lekang oleh waktu.",
  },
  {
    number: "03",
    label: "Presisi Teknis",
    title: "Peralatan & Hasil Prima",
    tag: "High-End Optics & Fast Delivery",
    desc: "Didukung lensa tajam berkualitas tinggi serta workflow kurasi cepat tanpa mengurangi standar estetika terbaik.",
  },
  {
    number: "04",
    label: "Pengalaman Klien",
    title: "Fleksibel & Personal",
    tag: "Tailored Session Experience",
    desc: "Setiap sesi disesuaikan dengan konsep dan preferensi klien demi kenyamanan selama pemotretan berlangsung.",
  },
  {
    number: "05",
    label: "Karya Abadi",
    title: "Dedikasi & Standar Mutu",
    tag: "Timeless Visual Legacy",
    desc: "Komitmen penuh untuk melahirkan karya visual bernilai seni tinggi yang selalu membanggakan kapan pun dilihat kembali.",
  },
]

function BrandTimelineRow({
  val,
  idx,
  total,
}: {
  val: (typeof coreValues)[0]
  idx: number
  total: number
}) {
  const rowRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start 95%", "start 55%"],
  })
  const lineProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 28 })
  const [isActive, setIsActive] = useState(idx === 0)

  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      setIsActive(v > 0.08 || idx === 0)
    })
  }, [scrollYProgress, idx])

  return (
    <motion.div
      ref={rowRef}
      initial={{ opacity: 0, y: 40, x: -12 }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-7 sm:py-9 group cursor-pointer transition-colors duration-200"
    >
      {/* Column 1: Number & Pillar Label */}
      <div className="md:col-span-3 flex items-baseline gap-2.5 md:block md:space-y-1">
        <div
          style={{ fontFamily: "var(--font-sans)" }}
          className={`text-3xl sm:text-4xl font-extrabold tracking-tight transition-colors duration-200 font-sans ${
            isActive ? "text-blue-600" : "text-neutral-900 group-hover:text-blue-600"
          }`}
        >
          {val.number}
        </div>
        <div
          style={{ fontFamily: "var(--font-sans)" }}
          className="text-xs sm:text-sm text-neutral-500 group-hover:text-neutral-700 font-medium transition-colors duration-200 font-sans"
        >
          {val.label}
        </div>
      </div>

      {/* Column 2: Continuous Timeline Track with Scroll-Driven Blue Progress & Glowing Node */}
      <div className="md:col-span-4 relative flex items-start gap-4">
        {/* Continuous Vertical Timeline Line & Bullet Node */}
        <div className="relative flex flex-col items-center shrink-0 self-stretch pt-1.5">
          {/* Base Neutral Track Line (bridges row padding seamlessly) */}
          <div
            className={`absolute w-px bg-neutral-300/80 left-[6.5px] z-0 ${
              idx === 0
                ? "top-3.5 -bottom-7 sm:-bottom-9"
                : idx === total - 1
                ? "-top-7 sm:-top-9 bottom-0"
                : "-top-7 sm:-top-9 -bottom-7 sm:-bottom-9"
            }`}
          />

          {/* Animated Blue Progress Line (Scroll-Driven, fills downward in blue matching reference image) */}
          <motion.div
            style={{
              scaleY: lineProgress,
              transformOrigin: "top",
            }}
            className={`absolute w-[2px] bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.55)] left-[6px] z-[1] ${
              idx === 0
                ? "top-3.5 -bottom-7 sm:-bottom-9"
                : idx === total - 1
                ? "-top-7 sm:-top-9 bottom-0"
                : "-top-7 sm:-top-9 -bottom-7 sm:-bottom-9"
            }`}
          />

          {/* Circle Node with Soft Glowing Ring matching reference image */}
          <div
            className={`w-3.5 h-3.5 rounded-full z-10 relative flex items-center justify-center transition-all duration-300 ${
              isActive
                ? "border-2 border-blue-600 bg-white ring-4 ring-blue-500/25 shadow-[0_0_12px_rgba(37,99,235,0.35)]"
                : "border-2 border-blue-600/70 bg-white ring-2 ring-blue-500/15 group-hover:ring-4 group-hover:ring-blue-500/25 shadow-[0_0_8px_rgba(37,99,235,0.2)]"
            }`}
          >
            <div
              className={`w-1.5 h-1.5 rounded-full bg-blue-600 transition-all duration-300 ${
                isActive ? "scale-100 opacity-100" : "scale-90 opacity-80 group-hover:scale-100 group-hover:opacity-100"
              }`}
            />
          </div>
        </div>

        {/* Title & Subtitle Tag (Using Host Grotesk font-sans) */}
        <div className="space-y-1">
          <h3
            style={{ fontFamily: "var(--font-sans)" }}
            className={`text-base sm:text-lg font-bold transition-colors duration-200 font-sans ${
              isActive ? "text-blue-600" : "text-neutral-900 group-hover:text-blue-600"
            }`}
          >
            {val.title}
          </h3>
          <p
            style={{ fontFamily: "var(--font-sans)" }}
            className={`text-xs sm:text-sm font-sans font-medium transition-colors duration-200 ${
              isActive ? "text-blue-500/90" : "text-neutral-500 group-hover:text-blue-500/90"
            }`}
          >
            {val.tag}
          </p>
        </div>
      </div>

      {/* Column 3: Narrative Description */}
      <div className="md:col-span-5">
        <p
          style={{ fontFamily: "var(--font-sans)" }}
          className="text-sm sm:text-base text-neutral-600 group-hover:text-neutral-800 leading-relaxed font-light transition-colors duration-200 font-sans"
        >
          {val.desc}
        </p>
      </div>
    </motion.div>
  )
}

export function BrandDetailSection() {
  const router = useRouter()
  const { navigate } = usePageTransition()

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-neutral-900 selection:bg-blue-500/20 selection:text-blue-900">
      {/* Floating Liquid Glass Top Navbar */}
      <LiquidGlassNavbar active="brand" />

      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-8 pb-10 sm:pb-16 lg:pb-20 px-4 sm:px-8 overflow-hidden">
        {/* Glow ambient background in soft bright colors */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-blue-300/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[350px] bg-indigo-200/25 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-[450px] h-[350px] bg-amber-200/20 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Transparent Glass Logo Card (Slide-In) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 45 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block mb-8"
          >
            <div className="relative group">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-blue-400 to-indigo-400 opacity-20 blur-xl group-hover:opacity-40 transition duration-500" />
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 bg-white/80 backdrop-blur-2xl rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.08)] flex items-center justify-center border border-white/90 overflow-hidden p-3">
                <img
                  src="/hero-logo.png"
                  alt="galleri.yo official logo"
                  className="w-[85%] h-[85%] object-contain scale-[1.85] filter drop-shadow-sm transition-transform duration-500 group-hover:scale-[1.95]"
                />
              </div>
            </div>
          </motion.div>

          {/* Titles with Entrance Animation */}
          <div className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, y: 20, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-neutral-900 font-sans leading-tight"
            >
              galleri.<span className="text-blue-600">yo</span>
            </motion.h1>

            <ShowUpText
              delay={0.25}
              as="p"
              className="text-lg sm:text-xl text-neutral-600 max-w-2xl mx-auto font-light leading-relaxed font-sans"
            >
              Merekam setiap ekspresi, merajut cerita berharga, dan mengabadikannya dalam karya visual berkelas dengan sentuhan estetika abadi.
            </ShowUpText>
          </div>

          {/* Transparent Continuous Right-Moving Stats Marquee (No Card Rectangles) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full overflow-hidden mt-6 sm:mt-10 lg:mt-16 py-3 sm:py-4"
          >
            {/* Soft gradient edge masks for seamless entry/exit */}
            <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#f7f6f2] via-[#f7f6f2]/80 to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#f7f6f2] via-[#f7f6f2]/80 to-transparent z-10 pointer-events-none" />

            <motion.div
              className="flex items-center w-max"
              animate={{ x: ["-50%", "0%"] }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 28,
                  ease: "linear",
                },
              }}
            >
              {[...brandStats, ...brandStats, ...brandStats, ...brandStats].map((stat, idx) => (
                <div key={idx} className="flex items-center">
                  <div className="flex flex-col items-center justify-center text-center px-8 sm:px-12 select-none group cursor-default">
                    <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-blue-600 transition-transform duration-300 group-hover:scale-105">
                      {stat.value}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-neutral-800 mt-1 tracking-tight">
                      {stat.label}
                    </span>
                    <span className="text-[11px] sm:text-xs text-neutral-500 font-medium mt-0.5 whitespace-nowrap">
                      {stat.sub}
                    </span>
                  </div>
                  {/* Subtle decorative dot separator */}
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400/40 shrink-0" />
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Brand Story Section (Clean, without enclosing card/rectangle) */}
      <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-8 border-t border-black/5 relative">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Title Column with Blur-In */}
            <motion.div
              initial={{ opacity: 0, y: 25, filter: "blur(12px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-4"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 leading-snug min-h-[5.5rem] sm:min-h-[5rem] flex items-start">
                <TypewriterText
                  text="Lebih dari Sekadar Potret, Ini Tentang Cerita Anda."
                  speed={42}
                  deleteSpeed={20}
                  pauseDuration={3200}
                  restartDelay={650}
                  loop={true}
                  highlightText="Cerita Anda."
                  highlightClassName="text-blue-600 font-extrabold"
                  cursorColor="bg-blue-600"
                />
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" />
            </motion.div>

            {/* Paragraph Column with Blur-In / Slide-In */}
            <motion.div
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-4 text-neutral-600 leading-relaxed text-sm sm:text-base font-light"
            >
              <p>
                <strong className="text-neutral-900 font-medium">galleri.yo</strong> berdiri resmi sejak bulan{" "}
                <strong className="text-blue-600 font-medium">Februari 2026</strong>, berakar dari antusiasme mendalam terhadap kekuatan cerita di balik sebuah gambar. Kami meyakini bahwa setiap fase penting kehidupan—mulai dari toga kelulusan yang diperjuangkan bertahun-tahun hingga tawa hangat bersama orang tercinta—layak diabadikan dengan keindahan visual tertinggi.
              </p>
              <p>
                Bergerak secara aktif dalam bidang <strong className="text-neutral-900 font-medium">photography, videography, serta photo editing</strong>, galleri.yo memadukan keahlian teknis komposisi cahaya dengan sentuhan seni modern. Setiap frame yang kami hasilkan melewati proses kurasi dan pewarnaan (color grading) yang teliti, sehingga memancarkan aura emosi yang hidup dan berkarakter.
              </p>
              <p>
                Bersama galleri.yo, momen berharga Anda tidak hanya tersimpan di dalam memori, melainkan hadir sebagai mahakarya visual yang akan selalu dibanggakan kapan pun dilihat kembali.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-8 border-t border-black/5 relative">
        <div className="max-w-6xl mx-auto space-y-6 sm:space-y-10 lg:space-y-12">
          {/* Services Section Title with Afterhours Masked Line-Up */}
          <div>
            <AnimatedTitle
              text="Layanan Kreatif galleri.yo"
              className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 leading-tight"
              highlightText="galleri.yo"
              highlightClassName="text-blue-600 font-extrabold"
            />
          </div>

          {/* Cards: Mobile Horizontal Swipe Carousel / Desktop 3-Column Grid */}
          <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto md:overflow-visible pb-4 pt-1 -mx-4 px-4 sm:-mx-8 sm:px-8 md:mx-0 md:px-0 snap-x snap-mandatory scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {brandServices.map((srv, idx) => {
              const Icon = srv.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 35, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.65, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-[84vw] max-w-[325px] sm:w-[350px] md:w-auto shrink-0 snap-center relative group rounded-3xl p-6 sm:p-7 bg-white/70 backdrop-blur-xl border border-white/80 ${srv.borderAccent} transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)] hover:-translate-y-1`}
                >
                  <div
                    className={`absolute -right-12 -top-12 w-36 h-36 rounded-full bg-gradient-to-br ${srv.accent} blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none`}
                  />

                  <div className="space-y-4 sm:space-y-5 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border shadow-sm group-hover:scale-110 transition-all duration-300 ${srv.iconColor}`}>
                        <Icon size={20} />
                      </div>
                      <span
                        style={{ fontFamily: "var(--font-sans)" }}
                        className="text-[11px] uppercase tracking-wider text-neutral-600 px-3 py-1 rounded-full bg-white/80 border border-white/90 font-medium font-sans shadow-sm"
                      >
                        {srv.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 mb-1.5 sm:mb-2">{srv.title}</h3>
                      <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">{srv.desc}</p>
                    </div>

                    <div className="pt-3 border-t border-black/5 space-y-2 sm:space-y-2.5">
                      {srv.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-xs text-neutral-700 font-medium">
                          <CheckCircle2 size={13} className="text-blue-500 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 relative z-10">
                    <button
                      onClick={() => navigate("/portfolio")}
                      className="w-full py-2.5 px-4 rounded-xl bg-white/80 hover:bg-white text-neutral-800 text-xs font-semibold border border-white/90 shadow-sm transition-all flex items-center justify-center gap-1.5 active:scale-98"
                    >
                      <span>Lihat Contoh Hasil</span>
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Mobile Swipe Cue Dots */}
          <div className="flex md:hidden items-center justify-center gap-1.5 pt-1">
            {brandServices.map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-neutral-300"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Commitment & Core Values Section - Professional Editorial Timeline Layout */}
      <section className="py-10 sm:py-16 lg:py-24 px-4 sm:px-8 border-t border-black/5 relative">
        <div className="max-w-5xl mx-auto">
          {/* Editorial Header Title with Afterhours Masked Line-Up */}
          <div>
            <AnimatedTitle
              text="Mengapa Memilih galleri.yo?"
              className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 leading-tight"
              highlightText="galleri.yo?"
              highlightClassName="text-blue-600 font-extrabold"
            />

            {/* Horizontal Line matching Image 2 */}
            <div className="w-full h-px bg-neutral-300/80 mt-4 sm:mt-6 mb-3 sm:mb-5" />
          </div>

          {/* Timeline Rows List with Scroll-Driven Blue Animated Progress */}
          <div className="divide-y-0">
            {coreValues.map((val, idx) => (
              <BrandTimelineRow key={idx} val={val} idx={idx} total={coreValues.length} />
            ))}
          </div>
        </div>
      </section>

      {/* Contact & CTA Section with Transparent Glass Card (Slide-In + Blur-In) */}
      <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-8 border-t border-black/5 relative z-10 bg-[#f7f6f2] shadow-[0_25px_50px_rgba(0,0,0,0.12)] overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl mx-auto bg-white/70 backdrop-blur-2xl border border-white/90 rounded-3xl p-6 sm:p-10 lg:p-12 text-center relative z-10 shadow-[0_20px_50px_rgba(0,0,0,0.06)]"
        >
          {/* CTA Title with Afterhours Masked Line-Up */}
          <div className="mb-4">
            <AnimatedTitle
              text="Abadikan Momen Berharga Bersama galleri.yo"
              className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 leading-tight"
              highlightText="galleri.yo"
              highlightClassName="text-blue-600 font-extrabold"
            />
          </div>
          <div className="mb-8">
            <ShowUpText
              delay={0.2}
              as="p"
              className="text-neutral-600 max-w-xl mx-auto text-sm sm:text-base font-light font-sans"
            >
              Segera rencanakan sesi pemotretan wisuda, potret personal, atau kebutuhan videografi Anda bersama kami.
            </ShowUpText>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-900 text-white font-medium text-sm hover:bg-neutral-800 transition-all shadow-md hover:scale-105"
            >
              <Instagram size={16} />
              <span>Instagram @galleri.yo</span>
            </a>

            <button
              onClick={() => navigate("/profile")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/80 hover:bg-white text-neutral-800 font-medium text-sm border border-white/90 shadow-sm transition-all"
            >
              <span>Lihat Profil Kreator</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </motion.div>
      </section>

      {/* Halden-Inspired Galleri.yo Bottom Closing Section */}
      <FooterSection />

      {/* Floating Liquid Glass Scroll to Top Button */}
      <ScrollToTop />
    </div>
  )
}
