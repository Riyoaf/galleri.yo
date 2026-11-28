"use client"

import React from "react"
import { motion } from "framer-motion"

interface AnimatedTitleProps {
  text: string
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span"
  className?: string
  delay?: number
  stagger?: number
  highlightText?: string
  highlightClassName?: string
}

/**
 * Afterhours-Style Section Title Animation (Multi-Device Responsive)
 * 
 * Each word is masked in an overflow-hidden container with ample ascender/descender
 * padding so letters like 'g', 'y', 'j', 'p', 'q' never get clipped on mobile or desktop.
 * Uses flexible CSS margin word spacing (mr-[0.25em]) so words wrap naturally
 * without horizontal overflow or awkward line breaks on narrow phone screens.
 */
export function AnimatedTitle({
  text,
  as: Component = "h2",
  className = "",
  delay = 0,
  stagger = 0.07,
  highlightText,
  highlightClassName = "text-blue-600 font-extrabold",
}: AnimatedTitleProps) {
  const words = text.split(" ")
  const MotionTag = (motion[Component] || motion.h2) as React.ElementType

  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      className={`font-sans break-words ${className}`}
    >
      {/* Screen reader only for full sentence accessibility */}
      <span className="sr-only">{text}</span>

      {/* Visual masked words with staggered slide-up */}
      <span aria-hidden="true" className="inline select-none">
        {words.map((word, i) => {
          const isHighlighted =
            highlightText &&
            word.toLowerCase().includes(highlightText.toLowerCase())

          return (
            <span
              key={i}
              className="inline-block mr-[0.26em] last:mr-0 align-top"
            >
              {/* Outer Mask with generous horizontal and vertical safety padding */}
              <span className="inline-block overflow-hidden px-[0.06em] -mx-[0.06em] pt-[0.12em] -mt-[0.12em] pb-[0.3em] -mb-[0.3em] align-top">
                <motion.span
                  variants={{
                    hidden: { y: "125%" },
                    visible: {
                      y: "0%",
                      transition: {
                        duration: 0.85,
                        delay: delay + i * stagger,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    },
                  }}
                  className={`inline-block will-change-transform ${
                    isHighlighted ? highlightClassName : ""
                  }`}
                >
                  {word}
                </motion.span>
              </span>
            </span>
          )
        })}
      </span>
    </MotionTag>
  )
}

interface ShowUpTextProps {
  children: React.ReactNode
  as?: "p" | "span" | "div" | "h3" | "h4" | "h5" | "h6"
  className?: string
  delay?: number
  duration?: number
}

/**
 * Clean & reliable Show-Up entrance animation for Subtitles and Descriptions.
 * Gently slides up 14px with smooth opacity transition.
 * Avoids restrictive overflow clipping to ensure 100% visibility across all viewports.
 */
export function ShowUpText({
  children,
  as = "p",
  className = "",
  delay = 0,
  duration = 0.65,
}: ShowUpTextProps) {
  const MotionTag = (motion[as] || motion.p) as React.ElementType

  return (
    <MotionTag
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </MotionTag>
  )
}
