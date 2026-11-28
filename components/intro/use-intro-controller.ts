"use client"

import { useState, useEffect, useCallback } from "react"

const INTRO_STORAGE_KEY = "galleriyo_intro_completed_v1"

export function useIntroController() {
  // Use null initially to prevent SSR hydration mismatch
  const [shouldPlay, setShouldPlay] = useState<boolean | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // Check session storage
    const hasSeen =
      typeof window !== "undefined" &&
      Boolean(sessionStorage.getItem(INTRO_STORAGE_KEY))

    if (prefersReducedMotion || hasSeen) {
      setShouldPlay(false)
      setIsCompleted(true)
    } else {
      setShouldPlay(true)
      setIsCompleted(false)
    }
  }, [])

  const markCompleted = useCallback(() => {
    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(INTRO_STORAGE_KEY, "true")
      }
    } catch {
      // ignore storage access error
    }
    setIsCompleted(true)
  }, [])

  const replay = useCallback(() => {
    try {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(INTRO_STORAGE_KEY)
      }
    } catch {
      // ignore
    }
    setIsCompleted(false)
    setShouldPlay(true)
  }, [])

  return {
    shouldPlay,
    isCompleted,
    markCompleted,
    replay,
  }
}

