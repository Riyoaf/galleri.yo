"use client"

import React, { forwardRef } from "react"
import Image from "next/image"

interface IntroLogoProps {
  className?: string
}

export const IntroLogo = forwardRef<HTMLDivElement, IntroLogoProps>(
  ({ className = "" }, ref) => {
    return (
      <div
        ref={ref}
        className={`relative flex items-center justify-center pointer-events-none select-none ${className}`}
        style={{ willChange: "transform, opacity, filter" }}
      >
        {/* Soft radial glow behind logo */}
        <div className="absolute w-24 h-24 rounded-full bg-blue-500/20 blur-xl pointer-events-none" />

        {/* Glass emblem container */}
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_12px_28px_rgba(0,85,191,0.12),inset_0_1px_2px_rgba(255,255,255,0.9)] flex items-center justify-center p-2.5">
          <Image
            src="/logo-icon.png"
            alt="galleri.yo emblem"
            width={48}
            height={48}
            priority
            className="w-full h-full object-contain filter drop-shadow-xs"
          />
        </div>
      </div>
    )
  }
)

IntroLogo.displayName = "IntroLogo"

