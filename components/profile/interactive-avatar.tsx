"use client"

import { useRef } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

interface InteractiveAvatarProps {
  imageSrc?: string
  alt?: string
}

export function InteractiveAvatar({
  imageSrc = "/kartun-profil-transparent.png",
  alt = "Riyo Andika Febriyan Avatar",
}: InteractiveAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const avatarWrapperRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!avatarWrapperRef.current || !containerRef.current) return

      // GSAP quickTo setters for ultra-smooth 60/120fps motion
      const xTo = gsap.quickTo(avatarWrapperRef.current, "x", { duration: 0.65, ease: "power3.out" })
      const yTo = gsap.quickTo(avatarWrapperRef.current, "y", { duration: 0.65, ease: "power3.out" })
      const rotYTo = gsap.quickTo(avatarWrapperRef.current, "rotationY", { duration: 0.65, ease: "power3.out" })
      const rotXTo = gsap.quickTo(avatarWrapperRef.current, "rotationX", { duration: 0.65, ease: "power3.out" })

      // Subtle dynamic floor shadow that moves opposite to tilt
      const shadowXTo = shadowRef.current
        ? gsap.quickTo(shadowRef.current, "x", { duration: 0.5, ease: "power2.out" })
        : () => {}
      const shadowScaleXTo = shadowRef.current
        ? gsap.quickTo(shadowRef.current, "scaleX", { duration: 0.5, ease: "power2.out" })
        : () => {}

      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()

        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2

        // Normalized offset from container center (-1 to 1)
        const deltaX = (e.clientX - centerX) / (window.innerWidth / 2)
        const deltaY = (e.clientY - centerY) / (window.innerHeight / 2)

        const clampedX = Math.max(-1, Math.min(1, deltaX))
        const clampedY = Math.max(-1, Math.min(1, deltaY))

        // Hover proximity detection
        const isHovering =
          e.clientX >= rect.left - 50 &&
          e.clientX <= rect.right + 50 &&
          e.clientY >= rect.top - 50 &&
          e.clientY <= rect.bottom + 50

        const intensity = isHovering ? 1.35 : 0.85

        // Animate avatar character with 3D tilt & smooth translation
        xTo(clampedX * 24 * intensity)
        yTo(clampedY * 18 * intensity)
        rotYTo(clampedX * 16 * intensity)
        rotXTo(-clampedY * 12 * intensity)

        // Subtle ground shadow reacting to perspective
        shadowXTo(clampedX * 15)
        shadowScaleXTo(1 + Math.abs(clampedX) * 0.15)
      }

      const handleMouseLeave = () => {
        // Elastic smooth bounce back to rest
        gsap.to(avatarWrapperRef.current, {
          x: 0,
          y: 0,
          rotationX: 0,
          rotationY: 0,
          duration: 1.1,
          ease: "elastic.out(1, 0.4)",
        })

        if (shadowRef.current) {
          gsap.to(shadowRef.current, {
            x: 0,
            scaleX: 1,
            duration: 0.9,
            ease: "power2.out",
          })
        }
      }

      window.addEventListener("mousemove", handleMouseMove)
      const currentContainer = containerRef.current
      currentContainer.addEventListener("mouseleave", handleMouseLeave)

      return () => {
        window.removeEventListener("mousemove", handleMouseMove)
        if (currentContainer) {
          currentContainer.removeEventListener("mouseleave", handleMouseLeave)
        }
      }
    },
    { scope: containerRef }
  )

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[340px] flex flex-col items-center justify-end select-none py-2"
      style={{ perspective: 1200 }}
    >
      {/* 3D Moving Standalone Avatar Character without any card or background */}
      <div
        ref={avatarWrapperRef}
        className="relative w-auto flex flex-col items-center justify-end will-change-transform cursor-grab active:cursor-grabbing"
        style={{ transformStyle: "preserve-3d" }}
      >
        <img
          src={imageSrc}
          alt={alt}
          className="max-h-[380px] sm:max-h-[440px] md:max-h-[470px] w-auto object-contain select-none pointer-events-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.12)] transition-transform duration-300"
        />

        {/* Soft Organic Floor Shadow */}
        <div
          ref={shadowRef}
          className="w-36 sm:w-44 h-4 rounded-full bg-black/15 blur-md -mt-2 -z-10 pointer-events-none"
        />
      </div>
    </div>
  )
}
