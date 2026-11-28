"use client"

import { useRef, useEffect, useState } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

interface DepthAvatarProps {
  imageSrc?: string
  depthSrc?: string
  alt?: string
}

export function DepthAvatar({
  imageSrc = "/kartun-profil-transparent.png",
  depthSrc = "/kartun-profil-depth.png",
  alt = "Riyo Andika Febriyan Interactive 3D Avatar",
}: DepthAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasWebGL, setHasWebGL] = useState(true)

  // Track smoothed mouse coordinates
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useGSAP(
    () => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container) return

      const gl = (canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      }) || canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null

      if (!gl) {
        setHasWebGL(false)
        return
      }

      // Vertex shader source
      const vsSource = `
        attribute vec2 a_position;
        varying vec2 v_uv;
        void main() {
          v_uv = (a_position + 1.0) * 0.5;
          v_uv.y = 1.0 - v_uv.y; // Invert Y for correct image orientation
          gl_Position = vec4(a_position, 0.0, 1.0);
        }
      `

      // Fragment shader source with 2.5D depth parallax displacement
      const fsSource = `
        precision mediump float;
        uniform sampler2D u_image;
        uniform sampler2D u_depth;
        uniform vec2 u_mouse;
        uniform float u_strength;
        varying vec2 v_uv;

        void main() {
          // Read depth at current UV (white = near/face, black = far/background)
          float depth = texture2D(u_depth, v_uv).r;

          // Parallax displacement vector:
          // Pixels with higher depth (face, nose) displace more towards cursor,
          // creating realistic 3D head turning and gaze following.
          vec2 displacement = u_mouse * (depth - 0.3) * u_strength;

          // Clamped texture sampling
          vec2 targetUV = clamp(v_uv + displacement, 0.0, 1.0);
          vec4 color = texture2D(u_image, targetUV);

          // Alpha fade at extreme edges
          gl_FragColor = color;
        }
      `

      // Compile shader helper
      function createShader(gl: WebGLRenderingContext, type: number, source: string) {
        const shader = gl.createShader(type)
        if (!shader) return null
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.error("Shader compile error:", gl.getShaderInfoLog(shader))
          gl.deleteShader(shader)
          return null
        }
        return shader
      }

      const vs = createShader(gl, gl.VERTEX_SHADER, vsSource)
      const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource)
      if (!vs || !fs) return

      const program = gl.createProgram()
      if (!program) return
      gl.attachShader(program, vs)
      gl.attachShader(program, fs)
      gl.linkProgram(program)

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(program))
        return
      }

      gl.useProgram(program)

      // Setup screen-filling quad geometry
      const positionBuffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      )

      const aPosition = gl.getAttribLocation(program, "a_position")
      gl.enableVertexAttribArray(aPosition)
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0)

      // Uniform locations
      const uImageLoc = gl.getUniformLocation(program, "u_image")
      const uDepthLoc = gl.getUniformLocation(program, "u_depth")
      const uMouseLoc = gl.getUniformLocation(program, "u_mouse")
      const uStrengthLoc = gl.getUniformLocation(program, "u_strength")

      // Load color texture
      const imageTexture = gl.createTexture()
      const imageObj = new Image()
      imageObj.crossOrigin = "anonymous"
      imageObj.src = imageSrc

      // Load depth map texture
      const depthTexture = gl.createTexture()
      const depthObj = new Image()
      depthObj.crossOrigin = "anonymous"
      depthObj.src = depthSrc

      let loadedCount = 0
      const onTextureLoad = () => {
        loadedCount++
        if (loadedCount === 2) {
          // Setup color image texture
          gl.activeTexture(gl.TEXTURE0)
          gl.bindTexture(gl.TEXTURE_2D, imageTexture)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imageObj)
          gl.uniform1i(uImageLoc, 0)

          // Setup depth map texture
          gl.activeTexture(gl.TEXTURE1)
          gl.bindTexture(gl.TEXTURE_2D, depthTexture)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthObj)
          gl.uniform1i(uDepthLoc, 1)

          // Update canvas internal resolution to match image aspect ratio
          canvas.width = imageObj.naturalWidth || 1024
          canvas.height = imageObj.naturalHeight || 1536
          gl.viewport(0, 0, canvas.width, canvas.height)

          setIsLoaded(true)
        }
      }

      imageObj.onload = onTextureLoad
      depthObj.onload = onTextureLoad

      // GSAP quickTo setters for mouse coordinates
      const mouseXTo = gsap.quickTo(mouseRef.current, "x", { duration: 0.5, ease: "power2.out" })
      const mouseYTo = gsap.quickTo(mouseRef.current, "y", { duration: 0.5, ease: "power2.out" })

      // Subtle dynamic floor shadow
      const shadowXTo = shadowRef.current
        ? gsap.quickTo(shadowRef.current, "x", { duration: 0.5, ease: "power2.out" })
        : () => {}

      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()

        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height * 0.25 // Pivot around head level

        // Offset from head center
        const deltaX = (e.clientX - centerX) / (window.innerWidth / 2)
        const deltaY = (e.clientY - centerY) / (window.innerHeight / 2)

        const clampedX = Math.max(-1, Math.min(1, deltaX))
        const clampedY = Math.max(-1, Math.min(1, deltaY))

        mouseXTo(clampedX)
        mouseYTo(-clampedY) // Inverted Y for shader
        shadowXTo(clampedX * 16)
      }

      const handleMouseLeave = () => {
        // Return eyes & head to center gaze
        gsap.to(mouseRef.current, {
          x: 0,
          y: 0,
          duration: 1.2,
          ease: "elastic.out(1, 0.4)",
        })
        if (shadowRef.current) {
          gsap.to(shadowRef.current, { x: 0, duration: 1, ease: "power2.out" })
        }
      }

      window.addEventListener("mousemove", handleMouseMove)
      container.addEventListener("mouseleave", handleMouseLeave)

      // Animation rendering loop
      let animId: number
      const render = () => {
        if (loadedCount === 2) {
          gl.uniform2f(uMouseLoc, mouseRef.current.x, mouseRef.current.y)
          gl.uniform1f(uStrengthLoc, 0.055) // Displacement intensity
          gl.drawArrays(gl.TRIANGLES, 0, 6)
        }
        animId = requestAnimationFrame(render)
      }
      render()

      return () => {
        window.removeEventListener("mousemove", handleMouseMove)
        container.removeEventListener("mouseleave", handleMouseLeave)
        cancelAnimationFrame(animId)
        gl.deleteProgram(program)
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
      {/* 2.5D WebGL Canvas displaying the standalone cutout person with interactive cursor tracking */}
      <div className="relative w-auto flex flex-col items-center justify-end will-change-transform cursor-crosshair">
        {hasWebGL ? (
          <canvas
            ref={canvasRef}
            className={`max-h-[380px] sm:max-h-[440px] md:max-h-[470px] w-auto object-contain select-none pointer-events-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.12)] transition-opacity duration-500 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : (
          /* Fallback image if WebGL is disabled */
          <img
            src={imageSrc}
            alt={alt}
            className="max-h-[380px] sm:max-h-[440px] md:max-h-[470px] w-auto object-contain select-none pointer-events-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.12)]"
          />
        )}

        {/* Soft Organic Floor Shadow */}
        <div
          ref={shadowRef}
          className="w-36 sm:w-44 h-4 rounded-full bg-black/15 blur-md -mt-2 -z-10 pointer-events-none"
        />
      </div>
    </div>
  )
}
