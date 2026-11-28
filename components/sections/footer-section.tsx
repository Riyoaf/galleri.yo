"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"
import { Instagram, Linkedin, Github, Globe } from "lucide-react"
import { usePageTransition } from "@/components/page-transition"
import { useSiteData, getEmailComposeUrl } from "@/lib/use-site-data"

export function FooterSection() {
  const { navigate } = usePageTransition()
  const { data } = useSiteData()
  const settings = data?.settings
  const containerRef = useRef<HTMLDivElement>(null)

  // Live clocks for Bali (WITA UTC+8) and Banyuwangi (WIB UTC+7)
  const [timeBali, setTimeBali] = useState("")
  const [timeBanyuwangi, setTimeBanyuwangi] = useState("")

  useEffect(() => {
    const updateTimes = () => {
      const now = new Date()
      try {
        const bali = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now)

        const banyuwangi = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now)

        setTimeBali(bali)
        setTimeBanyuwangi(banyuwangi)
      } catch {
        setTimeBali(now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }))
        setTimeBanyuwangi(now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }))
      }
    }

    updateTimes()
    const timer = setInterval(updateTimes, 1000)
    return () => clearInterval(timer)
  }, [])

  // Scroll-linked "muncul perlahan" curtain reveal animation matching Halden
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  })

  // Title reveals smoothly as the curtain opens
  const wordmarkY = useTransform(smoothProgress, [0.05, 0.65], [60, 0])
  const wordmarkOpacity = useTransform(smoothProgress, [0.05, 0.55], [0, 1])

  // Columns fade and rise smoothly
  const contentY = useTransform(smoothProgress, [0.2, 0.8], [40, 0])
  const contentOpacity = useTransform(smoothProgress, [0.2, 0.75], [0, 1])

  // Glow expands softly
  const glowScale = useTransform(smoothProgress, [0.1, 0.85], [0.85, 1.05])
  const glowOpacity = useTransform(smoothProgress, [0.1, 0.6], [0.35, 1])

  // Bottom rule scaleX draws from left to right
  const ruleScaleX = useTransform(smoothProgress, [0.35, 0.85], [0, 1])

  const whatsappNum = (settings?.whatsapp || "85749444382").replace(/[^0-9]/g, "")
  const whatsappUrl = `https://wa.me/${whatsappNum.startsWith("0") ? "62" + whatsappNum.slice(1) : whatsappNum.startsWith("62") ? whatsappNum : "62" + whatsappNum}?text=${encodeURIComponent(settings?.whatsappMessage || "Halo galleri.yo, saya tertarik untuk booking sesi foto / konsultasi.")}`

  return (
    <div
      ref={containerRef}
      id="footer"
      className="relative z-0 w-full min-h-screen lg:h-screen [clip-path:polygon(0%_0%,100%_0%,100%_100%,0%_100%)] max-md:h-auto max-md:[clip-path:none]"
    >
      <footer className="relative lg:fixed lg:bottom-0 lg:left-0 w-full min-h-screen lg:h-screen bg-[#030508] text-white overflow-hidden flex flex-col justify-between px-[5vw] py-[3.5vh] max-lg:px-[6vw] max-md:px-[7vw] select-none">
        
        {/* Halden signature deep blue radial glow backdrop filling the full screen */}
        <motion.div
          style={{ scale: glowScale, opacity: glowOpacity }}
          className="absolute left-[5%] top-[-10%] h-[150%] w-[75%] pointer-events-none will-change-transform"
        >
          <div
            className="w-full h-full"
            style={{
              background:
                "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(37, 99, 235, 0.45) 0%, rgba(30, 58, 138, 0.25) 40%, transparent 72%)",
            }}
          />
        </motion.div>
        
        <div
          className="absolute bottom-[-30%] left-[-10%] h-[100%] w-[85%] pointer-events-none will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(30, 58, 138, 0.35) 0%, transparent 70%)",
          }}
        />

        {/* TOP: Giant Halden-style Full-Frame Wordmark: "galleri.yo" */}
        <div className="relative w-full z-10 flex-1 flex flex-col justify-center items-center py-2 sm:py-4">
          <motion.div
            style={{ y: wordmarkY, opacity: wordmarkOpacity }}
            className="w-full flex justify-center items-center text-center overflow-visible"
          >
            <h2
              className="font-bold text-white tracking-[-0.04em] leading-[1.08] select-none text-center font-sans block w-full py-2 sm:py-4 px-1"
              style={{ fontSize: "clamp(3.8rem, min(calc(100vw * 0.165), 32vh), 22rem)" }}
            >
              galleri.yo
            </h2>
          </motion.div>
        </div>

        {/* MIDDLE: 3-Column Info Grid matching Halden reference: About | Studio | Contact */}
        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative w-full z-10 pt-2 pb-6 sm:pb-8"
        >
          <div className="grid grid-cols-12 gap-x-8 max-lg:gap-x-8 gap-y-10 max-lg:grid-cols-6 max-md:grid-cols-1">
            
            {/* Column 1: About (5 cols) */}
            <div className="col-span-5 max-lg:col-span-6 max-md:col-span-1 flex flex-col items-start gap-3.5">
              <h3 className="font-sans text-xl sm:text-[22px] font-medium text-white tracking-tight">
                About
              </h3>
              <p className="w-[88%] text-sm sm:text-base lg:text-[17px] leading-[1.55] text-white/70 max-lg:w-full font-light font-sans">
                Studio visual dan kreatif yang memadukan kepekaan estetika fotografi wisuda &amp; portrait personal, desain interaksi UI/UX, serta rekayasa web modern untuk menciptakan karya yang bermakna dan abadi.
              </p>

              {/* Social Buttons with Halden styling */}
              <div className="flex items-center gap-2.5 pt-1">
                {[
                  {
                    icon: Instagram,
                    href: settings?.instagram || "https://instagram.com/galleri.yo",
                    label: "Instagram @galleri.yo",
                  },
                  {
                    icon: Linkedin,
                    href: settings?.linkedin || "https://www.linkedin.com/in/riyo-andika-febriyan/",
                    label: "LinkedIn Riyo Andika",
                  },
                  {
                    icon: Globe,
                    href: settings?.website || "https://galleriyo.com",
                    label: "Website Portofolio",
                  },
                  {
                    icon: Github,
                    href: settings?.github || "https://github.com/Riyoaf",
                    label: "GitHub Repository",
                  },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-10 h-10 rounded-lg border border-white/20 bg-white/[0.04] hover:bg-white hover:text-black text-white/85 flex items-center justify-center transition-all duration-300 hover:scale-105 shadow-sm"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Studio / Navigation (3 cols) */}
            <nav
              aria-label="Studio Links"
              className="col-span-3 col-start-7 max-lg:col-span-3 max-lg:col-start-1 max-md:col-span-1 flex flex-col gap-3.5"
            >
              <h3 className="font-sans text-xl sm:text-[22px] font-medium text-white tracking-tight">
                Studio
              </h3>
              <ul className="flex flex-col items-start gap-2 text-sm sm:text-base lg:text-[17px] text-white/70 font-light font-sans">
                {[
                  { label: "Work / Portofolio", href: "/portfolio" },
                  { label: "Design & UI/UX", href: "/portfolio/design" },
                  { label: "Developer", href: "/portfolio/developer" },
                  { label: "Services & Brand", href: "/brand" },
                  { label: "About Creator", href: "/profile" },
                  { label: "Tools & Stack", href: "/profile#tools" },
                  { label: "Pengalaman Kerja", href: "/profile#experience" },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => navigate(link.href)}
                      className="group relative inline-flex overflow-hidden leading-[1.3] text-white/70 transition-colors duration-300 hover:text-white cursor-pointer text-left"
                    >
                      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.2,1,0.3,1)] group-hover:-translate-y-full">
                        {link.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-full block text-white transition-transform duration-500 ease-[cubic-bezier(0.2,1,0.3,1)] group-hover:-translate-y-full"
                      >
                        {link.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Column 3: Contact & Real-time Location Clocks (4 cols) */}
            <div className="col-span-3 col-start-10 max-lg:col-span-3 max-md:col-span-1 flex flex-col gap-3.5">
              <h3 className="font-sans text-xl sm:text-[22px] font-medium text-white tracking-tight">
                Contact
              </h3>
              <ul className="flex flex-col items-start gap-2.5 text-sm sm:text-base lg:text-[17px] text-white/70 font-light font-sans">
                {/* Book a Call / Session */}
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex overflow-hidden leading-[1.3] text-white/90 hover:text-white font-medium transition-colors"
                  >
                    <span className="block transition-transform duration-500 ease-[cubic-bezier(0.2,1,0.3,1)] group-hover:-translate-y-full">
                      Book a Session ↗
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-full block text-white transition-transform duration-500 ease-[cubic-bezier(0.2,1,0.3,1)] group-hover:-translate-y-full"
                    >
                      Book a Session ↗
                    </span>
                  </a>
                </li>

                {/* Email */}
                <li>
                  <a
                    href={getEmailComposeUrl(settings?.email)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/75 hover:text-white transition-colors"
                  >
                    {settings?.email || "febrianrio886@gmail.com"}
                  </a>
                </li>

                {/* Phone */}
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/75 hover:text-white transition-colors"
                  >
                    {settings?.phone || "+62 857 4944 4382"}
                  </a>
                </li>

                {/* Real-time World Clocks matching Halden reference */}
                <li className="pt-2 flex flex-col gap-1.5 tabular-nums text-white/75 text-sm sm:text-base font-sans">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                    <span className="text-white/90 font-normal">Bali</span>
                    <span className="text-white/65">{timeBali || "20:30"} WITA</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                    <span className="text-white/90 font-normal">Banyuwangi</span>
                    <span className="text-white/65">{timeBanyuwangi || "19:30"} WIB</span>
                  </div>
                </li>
              </ul>
            </div>

          </div>
        </motion.div>

        {/* BOTTOM: Credits Bar with Animated Drawing Rule */}
        <div className="relative w-full z-10 grid grid-cols-1 md:grid-cols-3 items-center gap-4 py-4 sm:py-[1.4vw] text-xs sm:text-[13px] text-white/60 font-sans border-t border-white/15">
          <motion.span
            style={{ scaleX: ruleScaleX, transformOrigin: "left" }}
            className="absolute inset-x-0 top-0 block h-px bg-white/20 pointer-events-none"
          />
          <div>
            <p>&copy; {new Date().getFullYear()} galleri.yo. All rights reserved.</p>
          </div>
          <div className="flex md:justify-center">
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault()
                alert("Kebijakan Privasi galleri.yo: Kami menjaga kerahasiaan data dan hak cipta seluruh karya visual klien.")
              }}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
          </div>
          <div className="md:text-right">
            <p className="text-white/60">
              By Riyo Andika Febriyan
            </p>
          </div>
        </div>

      </footer>
    </div>
  )
}
