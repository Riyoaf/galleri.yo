"use client"

import React, { forwardRef } from "react"

interface IntroBrandRevealProps {
  leftRef?: React.Ref<HTMLDivElement>
  rightRef?: React.Ref<HTMLDivElement>
  bottomRef?: React.Ref<HTMLDivElement>
  className?: string
}

export const IntroBrandReveal = forwardRef<HTMLDivElement, IntroBrandRevealProps>(
  ({ leftRef, rightRef, bottomRef, className = "" }, _ref) => {
    return (
      <div
        className={`absolute inset-0 pointer-events-none select-none p-6 sm:p-10 lg:p-14 flex flex-col justify-between ${className}`}
      >
        {/* Top bar placeholder for spacing */}
        <div className="w-full flex justify-between items-start" />

        {/* Middle row: Left and Right metadata */}
        <div className="w-full flex items-center justify-between">
          {/* Left Metadata */}
          <div
            ref={leftRef}
            className="flex flex-col space-y-1 max-w-[180px] sm:max-w-xs"
            style={{ willChange: "transform, opacity" }}
          >
            <span className="text-xs sm:text-sm font-semibold tracking-tight text-neutral-900">
              Visual Storytelling
            </span>
            <span className="text-[11px] sm:text-xs text-neutral-500 font-light leading-relaxed">
              Photography, Interaction &amp; Modern Digital Craft
            </span>
          </div>

          {/* Right Metadata */}
          <div
            ref={rightRef}
            className="flex flex-col space-y-1 items-end text-right max-w-[180px] sm:max-w-xs"
            style={{ willChange: "transform, opacity" }}
          >
            <span className="text-xs sm:text-sm font-semibold tracking-tight text-neutral-900">
              Denpasar, Bali
            </span>
            <span className="text-[11px] sm:text-xs text-neutral-500 font-normal tracking-wider">
              &copy; 2026 &bull; galleri.yo
            </span>
          </div>
        </div>

        {/* Bottom Center Narrative Subtitle */}
        <div
          ref={bottomRef}
          className="w-full flex justify-center text-center pb-2 sm:pb-4"
          style={{ willChange: "transform, opacity" }}
        >
          <p className="text-[11px] sm:text-xs text-neutral-500 font-normal tracking-wide max-w-md">
            Creative Portfolio Studio &bull; Riyo Andika Febriyan
          </p>
        </div>
      </div>
    )
  }
)

IntroBrandReveal.displayName = "IntroBrandReveal"

