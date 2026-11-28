"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"

const images = [
  { src: "/minimal-architecture-portfolio-with-clean-lines.jpg", rotate: -8, x: -1 },
  { src: "/fashion-photography-editorial-black-and-white.jpg", rotate: 0, x: 0 },
  { src: "/modern-ui-design-portfolio-mockup.jpg", rotate: 8, x: 1 },
]

export function StackedPhotosSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const rotate1 = useTransform(scrollYProgress, [0, 1], [-8, -20])
  const rotate3 = useTransform(scrollYProgress, [0, 1], [8, 20])
  const x1 = useTransform(scrollYProgress, [0, 1], [-60, -220])
  const x3 = useTransform(scrollYProgress, [0, 1], [60, 220])
  const y = useTransform(scrollYProgress, [0, 1], [-20, 80])

  return (
    <section
      ref={containerRef}
      className="relative bg-background py-24 overflow-hidden flex items-center justify-center min-h-[70vh]"
    >
      {/* Label */}
      <motion.p
        className="absolute top-12 left-1/2 -translate-x-1/2 text-muted-foreground text-xs uppercase tracking-widest z-10"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        Selected Work
      </motion.p>

      {/* Stacked images */}
      <div className="relative flex items-center justify-center h-[480px] w-full">
        {/* Left photo */}
        <motion.div
          className="absolute w-[240px] md:w-[300px] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
          style={{ rotate: rotate1, x: x1, y, zIndex: 1 }}
          initial={{ clipPath: "inset(100% 0 0 0)", opacity: 0 }}
          whileInView={{ clipPath: "inset(0 0 0 0)", opacity: 1 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.03, zIndex: 10 }}
          transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          data-clickable
        >
          <img
            src={images[0].src}
            alt="Portfolio work 1"
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Center photo */}
        <motion.div
          className="relative w-[240px] md:w-[300px] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
          style={{ y, zIndex: 2 }}
          initial={{ clipPath: "inset(100% 0 0 0)", opacity: 0 }}
          whileInView={{ clipPath: "inset(0 0 0 0)", opacity: 1 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.03, zIndex: 10 }}
          transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          data-clickable
        >
          <img
            src={images[1].src}
            alt="Portfolio work 2"
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Right photo */}
        <motion.div
          className="absolute w-[240px] md:w-[300px] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
          style={{ rotate: rotate3, x: x3, y, zIndex: 1 }}
          initial={{ clipPath: "inset(100% 0 0 0)", opacity: 0 }}
          whileInView={{ clipPath: "inset(0 0 0 0)", opacity: 1 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.03, zIndex: 10 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          data-clickable
        >
          <img
            src={images[2].src}
            alt="Portfolio work 3"
            className="w-full h-full object-cover"
          />
        </motion.div>
      </div>
    </section>
  )
}
