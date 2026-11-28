"use client"

import React, { forwardRef } from "react"
import Image from "next/image"

export interface CascadeImage {
  id: string
  src: string
  alt: string
  tag: string
  location?: string
  isLogo?: boolean
}

export const INTRO_IMAGES: CascadeImage[] = [
  {
    id: "portfolio",
    src: "/hero-graduation.jpg",
    alt: "Portofolio Wisuda & Karya Fotografi",
    tag: "Portofolio",
    location: "Galeri Wisuda",
  },
  {
    id: "brand",
    src: "/hero-logo.png",
    alt: "galleri.yo Studio & Visual Branding",
    tag: "Brand Studio",
    location: "Filosofi Visual",
    isLogo: true,
  },
  {
    id: "profile",
    src: "/hero-profile.jpg",
    alt: "Riyo Andika Febriyan",
    tag: "Profil Kreator",
    location: "Riyo Andika F.",
  },
  {
    id: "editorial",
    src: "/uploads/shot_1793986337763_edit_kris_1.jpg",
    alt: "Sudirman Editorial Photography",
    tag: "Karya Pilihan",
    location: "Editorial Series",
  },
]

interface IntroImageCascadeProps {
  cardsRef: React.MutableRefObject<(HTMLDivElement | null)[]>
  containerRef?: React.Ref<HTMLDivElement>
  className?: string
  interactive?: boolean
  onCardClick?: (index: number) => void
}

export const IntroImageCascade = forwardRef<HTMLDivElement, IntroImageCascadeProps>(
  ({ cardsRef, containerRef, className = "", interactive = false, onCardClick }, _ref) => {
    return (
      <div
        ref={containerRef}
        className={`relative flex items-center justify-center w-full h-full pointer-events-none ${className}`}
      >
        {INTRO_IMAGES.map((img, index) => {
          return (
            <div
              key={img.id}
              ref={(el) => {
                cardsRef.current[index] = el
              }}
              onClick={() => {
                if (interactive && onCardClick) {
                  onCardClick(index)
                }
              }}
              className={`absolute w-[210px] sm:w-[250px] md:w-[280px] lg:w-[300px] aspect-[3/4] rounded-3xl overflow-hidden bg-white/75 p-2.5 backdrop-blur-xl border border-white/95 shadow-[0_22px_50px_rgba(0,0,0,0.18)] select-none will-change-transform ${
                interactive ? "pointer-events-auto cursor-pointer" : ""
              }`}
              style={{
                zIndex: index + 1,
                transformOrigin: "center 85%",
              }}
            >
              {/* Inner photo container */}
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-neutral-900 group">
                {img.isLogo ? (
                  <div className="w-full h-full bg-white flex flex-col items-center justify-center relative overflow-hidden p-6">
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-contain filter drop-shadow-md scale-110"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full relative bg-neutral-900">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 640px) 210px, (max-width: 1024px) 280px, 300px"
                      priority
                      className="object-cover object-center"
                    />
                    {/* Subtle vignette overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />
                  </div>
                )}

                {/* Mini card tag badge */}
                <div className="absolute top-3 left-3 z-20">
                  <span
                    className={`inline-flex items-center text-[10px] font-medium tracking-wider uppercase px-3 py-1 rounded-full backdrop-blur-md border shadow-sm ${
                      img.isLogo
                        ? "bg-white/90 text-neutral-800 border-neutral-200"
                        : "bg-black/50 text-white border-white/20"
                    }`}
                  >
                    {img.tag}
                  </span>
                </div>

                {/* Bottom mini location */}
                {img.location && (
                  <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none">
                    <p
                      className={`text-xs font-bold truncate drop-shadow-sm ${
                        img.isLogo ? "text-neutral-900" : "text-white"
                      }`}
                    >
                      {img.location}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }
)

IntroImageCascade.displayName = "IntroImageCascade"
