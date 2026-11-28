"use client"

import { useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { ChevronDown } from "lucide-react"

const categories = ["Latest Work", "Photography", "Architecture", "Branding", "Interior", "Street"]

const galleryItems = [
  {
    src: "/pg-street-night.jpg",
    label: "Street",
    location: "Night City",
    category: "Street",
  },
  {
    src: "/fashion-photography-editorial-black-and-white.jpg",
    label: "Fashion",
    location: "Monochrome",
    category: "Photography",
  },
  {
    src: "/pg-architecture.jpg",
    label: "Architecture",
    location: "Minimal Build",
    category: "Architecture",
  },
  {
    src: "/pg-interior.jpg",
    label: "Interior",
    location: "Living Space",
    category: "Interior",
  },
  {
    src: "/pg-branding.jpg",
    label: "Branding",
    location: "Personal Brand",
    category: "Branding",
  },
  {
    src: "/pg-aerial-night.jpg",
    label: "Aerial",
    location: "City at Night",
    category: "Street",
  },
  {
    src: "/modern-architecture-building-exterior-minimal.jpg",
    label: "Architecture",
    location: "Exterior",
    category: "Architecture",
  },
  {
    src: "/interior-design-minimalist-living-room-natural-lig.jpg",
    label: "Interior",
    location: "Natural Light",
    category: "Interior",
  },
  {
    src: "/personal-branding-digital-marketing.jpg",
    label: "Branding",
    location: "Digital",
    category: "Branding",
  },
]

export function GalleryGrid() {
  const [activeCategory, setActiveCategory] = useState("Latest Work")
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const filtered =
    activeCategory === "Latest Work"
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeCategory)

  return (
    <div className="flex flex-col gap-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        {/* Category dropdown */}
        <div className="relative" data-dropdown="true" data-no-contrast="true">
          <button
            onClick={() => setDropdownOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            className="flex items-center gap-1.5 text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 transition-colors px-3.5 py-2 rounded-xl"
          >
            {activeCategory}
            <ChevronDown
              size={14}
              className={`text-neutral-500 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>
          {dropdownOpen && (
            <div
              role="listbox"
              className="absolute top-full left-0 mt-1.5 bg-white rounded-xl shadow-lg border border-neutral-100 py-1.5 z-20 min-w-[160px]"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  role="option"
                  aria-selected={activeCategory === cat}
                  onClick={() => {
                    setActiveCategory(cat)
                    setDropdownOpen(false)
                  }}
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
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-3">
        {filtered.slice(0, 6).map((item, i) => (
          <motion.div
            key={`${item.src}-${i}`}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, delay: i * 0.04 }}
            className="relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer group bg-neutral-200"
          >
            <Image
              src={item.src}
              alt={item.label}
              fill
              sizes="(max-width: 768px) 33vw, 15vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/20 opacity-70 group-hover:opacity-90 transition-opacity" />
            {/* Label top-left */}
            <div className="absolute top-2.5 left-2.5">
              <span className="text-white text-[10px] font-semibold tracking-wide leading-none drop-shadow">
                {item.location}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
