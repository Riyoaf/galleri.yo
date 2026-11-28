"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import gsap from "gsap"
import { Play, RotateCcw, Sparkles, Eye, Compass, Video } from "lucide-react"

const TOTAL_FRAMES = 54
const CENTER_FRAME = 27

interface InteractiveLandscapeCeoProps {
  className?: string
  onGazeChange?: (angle: number, direction: "left" | "center" | "right") => void
}

export function InteractiveLandscapeCeo({
  className = "",
  onGazeChange,
}: InteractiveLandscapeCeoProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const card3dRef = useRef<HTMLDivElement>(null)

  const [isReady, setIsReady] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [currentFrameIndex, setCurrentFrameIndex] = useState(CENTER_FRAME)
  const [gazeDirection, setGazeDirection] = useState<"left" | "center" | "right">("center")
  const [gazeDegrees, setGazeDegrees] = useState(0)
  const [isPlayingVideo, setIsPlayingVideo] = useState(false)
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 })

  // Preloaded images cache
  const imagesRef = useRef<HTMLImageElement[]>([])
  const frameTracker = useRef({ frame: CENTER_FRAME })
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null)
  const idleTweenRef = useRef<gsap.core.Tween | null>(null)

  // Draw a specific frame to canvas
  const drawFrame = useCallback((frameIdx: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const clampedIdx = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIdx)))
    const img = imagesRef.current[clampedIdx]
    if (!img || !img.complete || img.naturalWidth === 0) return

    // Clear and draw with high quality
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

    setCurrentFrameIndex(clampedIdx)

    // Calculate gaze degrees (-18 deg to +18 deg)
    const norm = (clampedIdx - CENTER_FRAME) / (TOTAL_FRAMES - 1 - CENTER_FRAME)
    const deg = Math.round(norm * 18)
    setGazeDegrees(deg)

    const dir: "left" | "center" | "right" = deg < -4 ? "left" : deg > 4 ? "right" : "center"
    setGazeDirection(dir)
    onGazeChange?.(deg, dir)
  }, [onGazeChange])

  // Preload all 54 WebP frames
  useEffect(() => {
    let loaded = 0
    const images: HTMLImageElement[] = []

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image()
      const frameNum = String(i).padStart(3, "0")
      img.src = `/ceo_frames/frame_${frameNum}.webp`

      img.onload = () => {
        loaded++
        setLoadProgress(Math.round((loaded / TOTAL_FRAMES) * 100))
        if (loaded === TOTAL_FRAMES) {
          imagesRef.current = images
          setIsReady(true)
          // Draw center frame initially
          requestAnimationFrame(() => drawFrame(CENTER_FRAME))
        }
      }

      img.onerror = () => {
        loaded++
        setLoadProgress(Math.round((loaded / TOTAL_FRAMES) * 100))
        if (loaded === TOTAL_FRAMES) {
          imagesRef.current = images
          setIsReady(true)
          requestAnimationFrame(() => drawFrame(CENTER_FRAME))
        }
      }

      images.push(img)
    }

    return () => {
      imagesRef.current = []
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      if (idleTweenRef.current) idleTweenRef.current.kill()
    }
  }, [drawFrame])

  // Start subtle breathing idle motion when mouse is inactive
  const startIdleBreathing = useCallback(() => {
    if (isPlayingVideo) return
    if (idleTweenRef.current) idleTweenRef.current.kill()

    // Smooth sinusoidal breathing sway around center
    idleTweenRef.current = gsap.to(frameTracker.current, {
      frame: CENTER_FRAME + 5,
      duration: 2.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      onUpdate: () => {
        drawFrame(Math.round(frameTracker.current.frame))
      },
    })
  }, [drawFrame, isPlayingVideo])

  // Mouse move tracking with GSAP
  useEffect(() => {
    if (!isReady || isPlayingVideo) return

    const handlePointerMove = (e: MouseEvent | PointerEvent) => {
      // Stop idle breathing
      if (idleTweenRef.current) {
        idleTweenRef.current.kill()
        idleTweenRef.current = null
      }

      // Calculate relative position based on full window or container
      const winW = window.innerWidth
      const winH = window.innerHeight

      const normX = Math.max(0, Math.min(1, e.clientX / winW))
      const normY = Math.max(0, Math.min(1, e.clientY / winH))

      setCursorPos({
        x: Math.round(normX * 100),
        y: Math.round(normY * 100),
      })

      // Target frame: 0 = Far Left, 27 = Center, 53 = Far Right
      const targetFrame = normX * (TOTAL_FRAMES - 1)

      // GSAP smooth damping tween for the head turn
      gsap.to(frameTracker.current, {
        frame: targetFrame,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
        onUpdate: () => {
          drawFrame(frameTracker.current.frame)
        },
      })

      // GSAP 3D card tilt & perspective
      if (card3dRef.current) {
        const tiltY = (normX - 0.5) * 7 // -3.5 to +3.5 deg
        const tiltX = (normY - 0.5) * -5 // -2.5 to +2.5 deg
        const shiftX = (normX - 0.5) * 12
        const shiftY = (normY - 0.5) * 8

        gsap.to(card3dRef.current, {
          rotateY: tiltY,
          rotateX: tiltX,
          x: shiftX,
          y: shiftY,
          duration: 0.6,
          ease: "power2.out",
          overwrite: "auto",
        })
      }

      // Reset idle timer
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      idleTimerRef.current = setTimeout(startIdleBreathing, 3500)
    }

    window.addEventListener("pointermove", handlePointerMove)
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
    }
  }, [isReady, isPlayingVideo, drawFrame, startIdleBreathing])

  // Toggle between interactive cursor tracking and playing original video
  const togglePlayVideo = () => {
    if (!videoRef.current) return

    if (isPlayingVideo) {
      videoRef.current.pause()
      setIsPlayingVideo(false)
      // Resume canvas rendering at center
      requestAnimationFrame(() => drawFrame(CENTER_FRAME))
    } else {
      setIsPlayingVideo(true)
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
      if (idleTweenRef.current) idleTweenRef.current.kill()
    }
  }

  // Handle video ended
  const handleVideoEnded = () => {
    setIsPlayingVideo(false)
    requestAnimationFrame(() => drawFrame(CENTER_FRAME))
    startIdleBreathing()
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none ${className}`}
      style={{ perspective: "1400px" }}
    >
      {/* 3D Moving Stage */}
      <div
        ref={card3dRef}
        className="relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden border border-neutral-200/80 shadow-[0_25px_70px_rgba(0,0,0,0.12)] bg-[#111317] transition-shadow duration-500"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Dynamic Studio Ambient Spotlight tracking cursor */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700 z-10"
          style={{
            background: `radial-gradient(600px circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(253, 77, 14, 0.12), rgba(49, 168, 255, 0.06) 40%, transparent 75%)`,
          }}
        />

        {/* Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none z-10" />

        {/* Loading Progress State */}
        {!isReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950 text-white z-20 space-y-3">
            <div className="w-10 h-10 border-2 border-neutral-700 border-t-[#0055bf] rounded-full animate-spin" />
            <p className="text-xs font-medium tracking-wider text-neutral-400">
              MEMUAT FRAME GSAP... {loadProgress}%
            </p>
          </div>
        )}

        {/* Main Canvas: 16:9 Landscape Avatar */}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isPlayingVideo ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />

        {/* Original Full Video Element (Plays when toggled) */}
        <video
          ref={videoRef}
          src="/Generated Video September 24, 2026 - 8_55PM.mp4"
          playsInline
          onEnded={handleVideoEnded}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 z-10 ${
            isPlayingVideo ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />

        {/* Top Control Overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20 pointer-events-none">
          {/* Live Gaze HUD Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium pointer-events-auto shadow-md">
            <span
              className={`w-2 h-2 rounded-full ${
                isPlayingVideo
                  ? "bg-amber-400 animate-pulse"
                  : "bg-emerald-400 animate-pulse"
              }`}
            />
            <span className="font-semibold text-neutral-200">
              {isPlayingVideo ? "VIDEO PLAYBACK" : "GSAP CURSOR TRACK"}
            </span>
            <span className="text-white/40">|</span>
            <span className="text-emerald-300">
              {gazeDirection.toUpperCase()} {gazeDegrees > 0 ? `+${gazeDegrees}°` : `${gazeDegrees}°`}
            </span>
          </div>

          {/* Video Toggle Button */}
          <button
            onClick={togglePlayVideo}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-neutral-900 text-xs font-medium backdrop-blur-md border border-white/40 shadow-lg transition-all hover:scale-105 active:scale-95 pointer-events-auto"
            title={isPlayingVideo ? "Kembali ke Cursor Mode" : "Tonton Full Video Asli"}
          >
            {isPlayingVideo ? (
              <>
                <RotateCcw size={13} className="text-[#0055bf]" />
                <span>Cursor Mode</span>
              </>
            ) : (
              <>
                <Play size={13} className="text-[#0055bf] fill-[#0055bf]" />
                <span>Putar Video Asli</span>
              </>
            )}
          </button>
        </div>

        {/* Bottom Overlay Info */}
        <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 z-20 pointer-events-none">
          {/* Name & Title */}
          <div className="text-white drop-shadow-md">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0055bf]/80 backdrop-blur-md text-white text-[10px] font-semibold tracking-wide uppercase mb-1">
              <Sparkles size={10} />
              Interactive AI Visual
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              Riyo Andika Febriyan
            </h3>
            <p className="text-white/70 text-xs sm:text-sm mt-0.5">
              Visual Creator &bull; UI/UX Designer &bull; Web Developer
            </p>
          </div>

          {/* Interactive Hint */}
          <div className="flex items-center gap-2 text-white/70 text-[11px] font-medium bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10 self-start sm:self-auto">
            <Compass size={13} className="text-amber-400 animate-spin" style={{ animationDuration: "12s" }} />
            <span>Gerakkan kursor untuk menoleh</span>
          </div>
        </div>
      </div>
    </div>
  )
}
