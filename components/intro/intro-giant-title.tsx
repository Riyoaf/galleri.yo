"use client"

import React, { forwardRef } from "react"

interface IntroGiantTitleProps {
  className?: string
  charsRef: React.MutableRefObject<(HTMLSpanElement | null)[]>
}

export const IntroGiantTitle = forwardRef<HTMLDivElement, IntroGiantTitleProps>(
  ({ className = "", charsRef }, ref) => {
    // Letters for "galleri.yo®"
    const letters = [
      { char: "g", key: "g" },
      { char: "a", key: "a1" },
      { char: "l", key: "l1" },
      { char: "l", key: "l2" },
      { char: "e", key: "e" },
      { char: "r", key: "r" },
      { char: "i", key: "i" },
      { char: ".", key: "dot" },
      { char: "y", key: "y" },
      { char: "o", key: "o" },
      { char: "®", key: "reg", isSup: true },
    ]

    return (
      <div
        ref={ref}
        className={`absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0 ${className}`}
      >
        <h1 className="flex items-baseline justify-center font-black tracking-[-0.05em] text-neutral-950 uppercase leading-none text-[15vw] sm:text-[14vw] lg:text-[13vw]">
          {letters.map((item, idx) => (
            <span
              key={item.key}
              className="inline-block overflow-hidden py-2"
              style={{ lineHeight: 0.95 }}
            >
              <span
                ref={(el) => {
                  charsRef.current[idx] = el
                }}
                className={`inline-block will-change-transform ${
                  item.isSup
                    ? "text-[0.4em] font-bold align-top ml-1 text-blue-600 tracking-normal"
                    : ""
                }`}
                style={{
                  display: "inline-block",
                  transformOrigin: "bottom center",
                }}
              >
                {item.char}
              </span>
            </span>
          ))}
        </h1>
      </div>
    )
  }
)

IntroGiantTitle.displayName = "IntroGiantTitle"

