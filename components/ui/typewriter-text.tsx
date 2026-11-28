"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { motion, useInView } from "framer-motion"

interface TypewriterTextProps {
  text?: string
  texts?: string[]
  speed?: number
  deleteSpeed?: number
  pauseDuration?: number
  restartDelay?: number
  delay?: number
  className?: string
  cursorColor?: string
  cursorChar?: string
  highlightText?: string
  highlightClassName?: string
  loop?: boolean
  onComplete?: () => void
}

/**
 * TypewriterText:
 * Animate text character-by-character with continuous infinite looping support (types, pauses, erases, and re-types).
 */
export function TypewriterText({
  text = "",
  texts,
  speed = 40,
  deleteSpeed = 20,
  pauseDuration = 3000,
  restartDelay = 600,
  delay = 200,
  className = "",
  cursorColor = "bg-blue-600",
  cursorChar,
  highlightText,
  highlightClassName = "text-blue-600 font-extrabold",
  loop = true,
  onComplete,
}: TypewriterTextProps) {
  const allTexts = useMemo(() => (texts && texts.length > 0 ? texts : [text]), [texts, text])
  const [textIndex, setTextIndex] = useState(0)
  const currentFullText = allTexts[textIndex] || ""

  const containerRef = useRef<HTMLSpanElement>(null)
  const isInView = useInView(containerRef, { margin: "-20px" })

  const [displayedLength, setDisplayedLength] = useState(0)
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting" | "restarting">("typing")

  useEffect(() => {
    if (!isInView || !currentFullText) return

    let timeout: NodeJS.Timeout

    if (phase === "typing") {
      if (displayedLength < currentFullText.length) {
        timeout = setTimeout(() => {
          setDisplayedLength((prev) => prev + 1)
        }, displayedLength === 0 ? delay : speed)
      } else {
        if (onComplete) onComplete()
        if (loop) {
          setPhase("pausing")
        }
      }
    } else if (phase === "pausing") {
      timeout = setTimeout(() => {
        setPhase("deleting")
      }, pauseDuration)
    } else if (phase === "deleting") {
      if (displayedLength > 0) {
        timeout = setTimeout(() => {
          setDisplayedLength((prev) => prev - 1)
        }, deleteSpeed)
      } else {
        setPhase("restarting")
      }
    } else if (phase === "restarting") {
      if (allTexts.length > 1) {
        setTextIndex((prev) => (prev + 1) % allTexts.length)
      }
      timeout = setTimeout(() => {
        setPhase("typing")
      }, restartDelay)
    }

    return () => clearTimeout(timeout)
  }, [
    isInView,
    displayedLength,
    phase,
    currentFullText,
    speed,
    deleteSpeed,
    pauseDuration,
    restartDelay,
    delay,
    loop,
    onComplete,
    allTexts.length,
  ])

  const currentString = currentFullText.slice(0, displayedLength)

  // Render text with optional highlight support
  const renderHighlighted = () => {
    if (!highlightText || !currentFullText.includes(highlightText)) {
      return <span>{currentString}</span>
    }

    const highlightStart = currentFullText.indexOf(highlightText)
    const highlightEnd = highlightStart + highlightText.length

    if (displayedLength <= highlightStart) {
      // Still before highlight
      return <span>{currentString}</span>
    } else if (displayedLength <= highlightEnd) {
      // Partially in highlight
      const normalPart = currentFullText.slice(0, highlightStart)
      const highlightPart = currentFullText.slice(highlightStart, displayedLength)
      return (
        <>
          <span>{normalPart}</span>
          <span className={highlightClassName}>{highlightPart}</span>
        </>
      )
    } else {
      // Past highlight
      const normalPart1 = currentFullText.slice(0, highlightStart)
      const highlightPart = highlightText
      const normalPart2 = currentFullText.slice(highlightEnd, displayedLength)
      return (
        <>
          <span>{normalPart1}</span>
          <span className={highlightClassName}>{highlightPart}</span>
          <span>{normalPart2}</span>
        </>
      )
    }
  }

  return (
    <span ref={containerRef} className={`inline-flex items-baseline ${className}`}>
      {/* Hidden for accessibility/SEO, screen readers read full text immediately */}
      <span className="sr-only">{currentFullText}</span>

      {/* Visually animated text */}
      <span aria-hidden="true">{renderHighlighted()}</span>

      {/* Blinking cursor */}
      <motion.span
        aria-hidden="true"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ repeat: Infinity, duration: 0.75, ease: "easeInOut" }}
        className={`inline-block ml-1 align-middle select-none ${
          cursorChar
            ? "font-mono font-normal text-blue-600"
            : `w-[2.5px] sm:w-[3.5px] h-[0.85em] ${cursorColor} rounded-full translate-y-[-2px]`
        }`}
      >
        {cursorChar || ""}
      </motion.span>
    </span>
  )
}
