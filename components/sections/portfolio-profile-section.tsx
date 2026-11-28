"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Instagram, Github, Linkedin, Mail } from "lucide-react"

const slides = [
  {
    src: "/fashion-model-editorial-portrait-dramatic-lighting.jpg",
    label: "Editorial",
    location: "Studio, Jakarta",
  },
  {
    src: "/fashion-photography-editorial-black-and-white.jpg",
    label: "Fashion",
    location: "Monochrome Series",
  },
  {
    src: "/modern-ui-design-portfolio-mockup.jpg",
    label: "UI/UX",
    location: "Digital Work",
  },
]

function HeroSlideshow() {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)

  const next = useCallback(() => {
    setDirection(1)
    setCurrent((c) => (c + 1) % slides.length)
  }, [])

  const prev = useCallback(() => {
    setDirection(-1)
    setCurrent((c) => (c - 1 + slides.length) % slides.length)
  }, [])

  useEffect(() => {
    const id = setTimeout(next, 5000)
    return () => clearTimeout(id)
  }, [current, next])

  return (
    <div className="relative w-full h-full overflow-hidden rounded-2xl bg-neutral-900 group shadow-2xl">
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={{
            enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0.6 }),
            center: { x: "0%", opacity: 1 },
            exit: (d: number) => ({ x: d > 0 ? "-100%" : "100%", opacity: 0.6 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.55, ease: [0.77, 0, 0.175, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={slides[current].src}
            alt={slides[current].label}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />
          <div className="absolute top-5 left-5">
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-medium tracking-widest uppercase border border-white/20">
              {slides[current].label}
            </span>
          </div>
          <div className="absolute bottom-16 left-5">
            <p className="text-white/60 text-xs tracking-wider uppercase">{slides[current].location}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white/30 z-10"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white/30 z-10"
      >
        <ChevronRight size={18} />
      </button>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setDirection(i > current ? 1 : -1)
              setCurrent(i)
            }}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === current ? "w-6 bg-white" : "w-1.5 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export function PortfolioProfileSection() {
  return (
    <section className="bg-[#f5f4f2] px-6 pt-16 pb-8 lg:pt-24 lg:pb-12" id="about">
      <div className="max-w-6xl mx-auto">
        <motion.p
          className="text-muted-foreground text-sm uppercase tracking-widest mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          About Me
        </motion.p>

        {/* ONE unified white card wrapping both panels */}
        <motion.div
          className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex flex-col lg:flex-row min-h-[600px]">
            {/* Left: Slideshow — flush to card edges */}
            <div className="w-full lg:w-[52%] min-h-[420px] lg:min-h-0 relative">
              <HeroSlideshow />
            </div>

            {/* Right: Profile info */}
            <div className="flex-1 flex flex-col gap-5 p-6 lg:p-8">
              {/* Avatar + Name */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-violet-200 flex-shrink-0 bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                  Y
                </div>
                <div>
                  <p className="font-semibold text-neutral-900 text-sm leading-tight">Your Name</p>
                  <p className="text-neutral-500 text-xs">Photographer &amp; Creative</p>
                </div>
              </div>

              {/* Bio */}
              <p className="text-neutral-600 text-sm leading-relaxed flex-1">
                I am a visual creator dedicated to capturing authentic moments and telling stories through photography, design, and creative imagery — wherever my journey takes me.
              </p>

              {/* Social buttons */}
              <div className="flex flex-col gap-2">
                {[
                  { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                  { icon: Github, label: "GitHub", href: "https://github.com" },
                  { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
                ].map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={15} className="text-neutral-500" />
                      <span className="text-sm text-neutral-700 font-medium">{label}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-300 group-hover:text-neutral-500 transition-colors">
                      <path d="M7 17L17 7M17 7H7M17 7v10" />
                    </svg>
                  </a>
                ))}
              </div>

              {/* Contact button */}
              <a
                href="mailto:hello@example.com"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-700 transition-colors"
              >
                <Mail size={15} />
                Contact me
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
