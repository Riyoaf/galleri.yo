"use client"

import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown } from "lucide-react"

const categories = ["All Work", "Photography", "Architecture", "Branding", "Interior", "Street"]

const galleryItems = [
  { src: "/pg-street-night.jpg", label: "Night City", category: "Street" },
  { src: "/fashion-photography-editorial-black-and-white.jpg", label: "Monochrome Fashion", category: "Photography" },
  { src: "/pg-architecture.jpg", label: "Minimal Build", category: "Architecture" },
  { src: "/pg-interior.jpg", label: "Living Space", category: "Interior" },
  { src: "/pg-branding.jpg", label: "Personal Brand", category: "Branding" },
  { src: "/pg-aerial-night.jpg", label: "Aerial City", category: "Street" },
  { src: "/modern-architecture-building-exterior-minimal.jpg", label: "Exterior", category: "Architecture" },
  { src: "/interior-design-minimalist-living-room-natural-lig.jpg", label: "Natural Light", category: "Interior" },
  { src: "/personal-branding-digital-marketing.jpg", label: "Digital Brand", category: "Branding" },
]

export function PortfolioGallerySection() {
  const [activeCategory, setActiveCategory] = useState("All Work")
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const filtered =
    activeCategory === "All Work"
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeCategory)

  return (
    <section className="bg-[#f5f4f2] px-6 pb-24" id="work">
      <div className="max-w-6xl mx-auto">
        <motion.p
          className="text-muted-foreground text-sm uppercase tracking-widest mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Selected Work
        </motion.p>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
          {/* Header row */}
          <div className="flex items-center justify-between mb-5">
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-1.5 text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 transition-colors px-3.5 py-2 rounded-xl"
              >
                {activeCategory}
                <ChevronDown
                  size={14}
                  className={`text-neutral-500 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              {dropdownOpen && (
                <div className="absolute top-full left-0 mt-1.5 bg-white rounded-xl shadow-lg border border-neutral-100 py-1.5 z-20 min-w-[160px]">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setActiveCategory(cat); setDropdownOpen(false) }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        activeCategory === cat
                          ? "text-neutral-900 font-semibold bg-neutral-50"
                          : "text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-sm text-neutral-400">{filtered.length} works</span>
          </div>

          {/* Grid */}
          <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((item, i) => (
                <motion.div
                  key={item.src}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer group bg-neutral-200"
                  data-clickable
                >
                  <Image
                    src={item.src}
                    alt={item.label}
                    fill
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/30 opacity-60 group-hover:opacity-90 transition-opacity" />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="text-white text-[10px] font-semibold tracking-wide drop-shadow-md">
                      {item.label}
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-[9px] font-medium tracking-wider uppercase border border-white/30">
                      {item.category}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
