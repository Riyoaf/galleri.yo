"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowUp } from "lucide-react"

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const isVisibleRef = useRef(false)
  const circleRef = useRef<SVGCircleElement>(null)

  // Circular progress dimensions
  const size = 44
  const strokeWidth = 2.5
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    let ticking = false

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight
          
          if (totalHeight > 0 && circleRef.current) {
            const progress = Math.min(100, Math.max(0, (scrollY / totalHeight) * 100))
            const offset = circumference - (progress / 100) * circumference
            circleRef.current.style.strokeDashoffset = `${offset}`
          }

          const shouldBeVisible = scrollY > 280
          if (isVisibleRef.current !== shouldBeVisible) {
            isVisibleRef.current = shouldBeVisible
            setIsVisible(shouldBeVisible)
          }

          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()

    return () => window.removeEventListener("scroll", handleScroll)
  }, [circumference])

  const scrollToTop = () => {
    if (typeof window !== "undefined" && (window as any).__lenis) {
      ;(window as any).__lenis.scrollTo(0, { duration: 1.1 })
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="fixed bottom-6 right-6 z-40"
        >
          <button
            onClick={scrollToTop}
            aria-label="Kembali ke atas"
            className="group relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_10px_25px_rgba(0,0,0,0.1),inset_0_1px_1.5px_rgba(255,255,255,1)] flex items-center justify-center text-neutral-800 hover:text-neutral-950 transition-all duration-300 hover:shadow-[0_14px_30px_rgba(0,0,0,0.15)] active:scale-95"
          >
            {/* Circular SVG Scroll Progress Indicator */}
            <svg
              width={size}
              height={size}
              className="absolute inset-0 -rotate-90 pointer-events-none"
            >
              {/* Background ring */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-neutral-200/50"
                fill="none"
              />
              {/* Active progress ring */}
              <circle
                ref={circleRef}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={circumference}
                strokeLinecap="round"
                className="text-blue-600"
                fill="none"
              />
            </svg>

            {/* Center Arrow Icon with micro-bounce on hover */}
            <ArrowUp
              size={18}
              className="transition-transform duration-300 group-hover:-translate-y-0.5"
            />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
