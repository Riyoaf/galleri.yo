"use client"

import Image from "next/image"
import { motion } from "framer-motion"

const portfolioItems = [
  "/portfolio-website-design-preview-modern.jpg",
  "/photography-portfolio-website-clean.jpg",
  "/architecture-firm-website-minimal.jpg",
  "/design-agency-portfolio-dark-theme.jpg",
  "/artist-portfolio-website-creative.jpg",
  "/writer-portfolio-website-elegant.jpg",
]

export function CarouselSection() {
  return (
    <section className="bg-primary py-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 mb-12">
        <motion.h2
          className="text-3xl md:text-4xl font-serif text-primary-foreground"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Built by creators, for creators.
        </motion.h2>
      </div>

      <div className="relative flex overflow-hidden">
        <motion.div
          className="flex gap-6 shrink-0 pr-6"
          animate={{ x: ["0%", "-100%"] }}
          transition={{
            duration: 35,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          {portfolioItems.map((src, i) => (
            <div
              key={`item-1-${i}`}
              className="relative flex-shrink-0 w-[300px] md:w-[400px] aspect-[16/10] rounded-xl overflow-hidden shadow-2xl bg-neutral-800"
              data-clickable
            >
              <Image
                src={src}
                alt={`Portfolio example ${i + 1}`}
                fill
                sizes="(max-width: 768px) 300px, 400px"
                className="object-cover"
              />
            </div>
          ))}
        </motion.div>

        <motion.div
          className="flex gap-6 shrink-0 pr-6"
          aria-hidden="true"
          animate={{ x: ["0%", "-100%"] }}
          transition={{
            duration: 35,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          {portfolioItems.map((src, i) => (
            <div
              key={`item-2-${i}`}
              className="relative flex-shrink-0 w-[300px] md:w-[400px] aspect-[16/10] rounded-xl overflow-hidden shadow-2xl bg-neutral-800"
              data-clickable
            >
              <Image
                src={src}
                alt={`Portfolio example ${i + 1}`}
                fill
                sizes="(max-width: 768px) 300px, 400px"
                className="object-cover"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

