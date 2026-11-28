"use client"

import { useState, Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, AlertCircle } from "lucide-react"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectPath = searchParams.get("redirect") || "/dashboard"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.")
      return
    }

    try {
      setLoading(true)
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk.")
      }

      router.push(redirectPath)
      router.refresh()
    } catch (err: any) {
      setError(err?.message || "Kredensial tidak valid.")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    try {
      setGoogleLoading(true)
      const res = await fetch("/api/auth/google", { method: "POST" })
      if (!res.ok) throw new Error("Gagal masuk dengan Google")
      router.push(redirectPath)
      router.refresh()
    } catch (err: any) {
      setError(err?.message || "Gagal masuk dengan Google.")
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex bg-[#080C14] text-slate-100 font-sans antialiased overflow-hidden">
      {/* ============================================================== */}
      {/* LEFT SECTION: 3D Paper-Cut Curves & galleri.yo Branding */}
      {/* ============================================================== */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#131B2A] flex-col justify-between p-14 overflow-hidden border-r border-slate-800/80">
        {/* Layered Organic Waves Background (SVG 3D paper-cut effect) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Base gradient backdrop */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#0A0E17]" />

          {/* Wave Layer 1 (Dark slate deep layer) */}
          <svg
            className="absolute top-0 right-0 h-full w-[140%] translate-x-1/4 opacity-90 filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
            viewBox="0 0 500 800"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M200 0C320 180 140 320 280 500C380 640 220 720 260 800H500V0H200Z"
              fill="url(#waveGrad1)"
            />
            <defs>
              <linearGradient id="waveGrad1" x1="200" y1="0" x2="500" y2="800" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0B1120" />
                <stop offset="0.5" stopColor="#111827" />
                <stop offset="1" stopColor="#030712" />
              </linearGradient>
            </defs>
          </svg>

          {/* Wave Layer 2 (Navy Slate Mid Layer) */}
          <svg
            className="absolute top-0 right-0 h-full w-[120%] translate-x-1/6 opacity-95 filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
            viewBox="0 0 500 800"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M170 0C290 160 120 340 250 520C340 650 180 730 220 800H500V0H170Z"
              fill="url(#waveGrad2)"
            />
            <defs>
              <linearGradient id="waveGrad2" x1="170" y1="0" x2="500" y2="800" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1E293B" />
                <stop offset="0.5" stopColor="#0F172A" />
                <stop offset="1" stopColor="#020617" />
              </linearGradient>
            </defs>
          </svg>

          {/* Wave Layer 3 (Deep Cobalt Blue Curve) */}
          <svg
            className="absolute top-0 right-0 h-full w-[110%] translate-x-1/8 filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.6)]"
            viewBox="0 0 500 800"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M140 0C250 150 100 360 210 540C300 660 150 740 180 800H500V0H140Z"
              fill="url(#waveGrad3)"
            />
            <defs>
              <linearGradient id="waveGrad3" x1="140" y1="0" x2="500" y2="800" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1E3A8A" />
                <stop offset="0.5" stopColor="#172554" />
                <stop offset="1" stopColor="#090D16" />
              </linearGradient>
            </defs>
          </svg>

          {/* Subtle Ambient Radial Highlight */}
          <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Top Header: "Welcome Back" matching image */}
        <div className="relative z-10">
          <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-white leading-tight font-sans">
            Welcome <br />
            <span className="text-slate-300 font-medium">Back</span>
          </h1>
        </div>

        {/* Center: galleri.yo Branding Lockup (Replacing "SaaS Admin Panel") */}
        <div className="relative z-10 flex items-center gap-5 my-auto">
          {/* Logo Badge (Curved Blue Ring icon matching reference) */}
          <div className="relative w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-blue-600 via-blue-500 to-sky-400 shadow-[0_0_30px_rgba(37,99,235,0.45)] flex items-center justify-center shrink-0">
            <div className="w-full h-full rounded-full bg-[#090D16] border-2 border-white/20 flex items-center justify-center p-3.5">
              <Image
                src="/logo-icon.png"
                alt="galleri.yo"
                width={48}
                height={48}
                className="w-full h-full object-contain filter brightness-0 invert"
              />
            </div>
          </div>

          {/* Brand Titles */}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-3xl xl:text-4xl font-bold text-white tracking-tight font-sans">
                galleri<span className="text-blue-500">.yo</span>
              </span>
            </div>
            <p className="text-base xl:text-lg font-medium text-slate-300 tracking-normal mt-0.5 font-sans">
              Admin Panel
            </p>
          </div>
        </div>

        {/* Empty bottom spacer to maintain flex layout balance */}
        <div className="relative z-10 h-6" />
      </div>

      {/* ============================================================== */}
      {/* RIGHT SECTION: Sign In Form matching reference image */}
      {/* ============================================================== */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative bg-[#090D16]">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center p-1.5">
              <Image
                src="/logo-icon.png"
                alt="galleri.yo"
                width={24}
                height={24}
                className="w-full h-full object-contain filter brightness-0 invert"
              />
            </div>
            <div>
              <span className="font-bold text-base text-white tracking-tight font-sans">
                galleri<span className="text-blue-500">.yo</span>
              </span>
              <span className="text-[11px] text-slate-400 block font-sans font-medium">Admin Panel</span>
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
              Admin Login
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed font-sans font-normal">
              Access the admin panel to manage users, roles, and system settings
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2.5 font-sans">
              <AlertCircle size={16} className="shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Sign In with Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#101625] hover:bg-[#172033] hover:border-slate-600 text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] disabled:opacity-50 font-sans"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.94 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>{googleLoading ? "Menghubungkan Google..." : "Sign in with Google"}</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-[#090D16] px-3 text-[11px] font-medium text-slate-500 uppercase tracking-wider shrink-0 font-sans">
              Or Sign in with Email
            </span>
            <div className="border-t border-slate-800 w-full" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 font-sans">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1523] border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm font-sans focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 font-sans">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1523] border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm font-sans focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password Row */}
            <div className="flex items-center justify-between text-xs pt-1 font-sans">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                />
                <span className="font-normal">Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => alert("Kredensial Login Administrator dapat diperiksa atau diubah melalui file .env.local (ADMIN_EMAIL & ADMIN_PASSWORD).")}
                className="text-slate-400 hover:text-white transition-colors font-normal"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button (Solid White Button matching reference) */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] disabled:opacity-50 mt-2 font-sans"
            >
              {loading ? "Memverifikasi..." : "Login"}
            </button>
          </form>

          {/* Footer Link */}
          <div className="pt-4 text-center text-xs text-slate-500 font-sans">
            <span>Not register yet ? </span>
            <Link
              href="/"
              className="text-white hover:text-blue-400 font-medium transition-colors"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080C14] flex items-center justify-center text-slate-400 font-sans text-xs">
          MEMUAT HALAMAN LOGIN...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
