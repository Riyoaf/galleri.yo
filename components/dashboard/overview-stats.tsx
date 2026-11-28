"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import {
  Image as ImageIcon,
  Link2,
  FolderTree,
  Film,
  Plus,
  Users,
  Eye,
  BarChart3,
  RefreshCw,
  Globe,
} from "lucide-react"
import { SiteData } from "@/lib/use-site-data"
import type { AnalyticsSummary } from "@/lib/analytics"

interface OverviewStatsProps {
  data: SiteData
  onNavigateTab: (tab: string) => void
  onOpenUpload: () => void
}

export function OverviewStats({ data, onNavigateTab, onOpenUpload }: OverviewStatsProps) {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [loadingAnalytics, setLoadingAnalytics] = useState(true)

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true)
    try {
      const res = await fetch(`/api/analytics?t=${Date.now()}`, { cache: "no-store" })
      if (res.ok) {
        const json = await res.json()
        setAnalytics(json)
      }
    } catch {
      // Ignore fetch failure
    } finally {
      setLoadingAnalytics(false)
    }
  }, [])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const totalPhotos = data.portfolio.length
  const totalSlides = data.heroSlides.length
  const totalCategories = data.categories.length
  const activeLinks = [
    data.settings.instagram,
    data.settings.github,
    data.settings.email,
    data.settings.whatsapp,
    data.settings.linkedin,
    data.settings.website,
  ].filter(Boolean).length

  const maxDailyViews = Math.max(
    ...(analytics?.last7Days || []).map((d) => d.views),
    1
  )
  const maxPageViews = Math.max(
    ...(analytics?.topPages || []).map((p) => p.views),
    1
  )

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ringkasan Sistem galleri.yo
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manajemen konten portofolio, file foto jepretan asli, dan link direct sosial media.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>Upload Foto Baru</span>
          </button>
          <a
            href="/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-900 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
          >
            Lihat Website
          </a>
        </div>
      </div>

      {/* 4 Metric Cards - Clean, High Contrast, Blue/Black/White */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Koleksi Portofolio
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <ImageIcon size={17} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{totalPhotos}</span>
            <span className="text-xs font-medium text-slate-500">Karya Foto</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Status Galeri</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Aktif Publik
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Hero Slideshow
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
              <Film size={17} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{totalSlides}</span>
            <span className="text-xs font-medium text-slate-500">Slide Utama</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Sisi Kiri Portofolio</span>
            <button
              onClick={() => onNavigateTab("slides")}
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
            >
              Kelola
            </button>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Kategori Terdaftar
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FolderTree size={17} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{totalCategories}</span>
            <span className="text-xs font-medium text-slate-500">Kategori</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Filter Aktif</span>
            <span className="font-medium text-slate-700">Fotografi, Videografi, dll</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Link Direct Kontak
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Link2 size={17} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{activeLinks}/6</span>
            <span className="text-xs font-medium text-slate-500">Terhubung</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>IG, WA, GitHub, Email</span>
            <button
              onClick={() => onNavigateTab("links")}
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
            >
              Ubah
            </button>
          </div>
        </div>
      </div>

      {/* View Analytics Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <BarChart3 size={17} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                View Analytics Pengunjung Website
              </h2>
              <p className="text-xs text-slate-500">
                Pantau jumlah pengunjung unik dan kunjungan halaman publik secara real-time
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loadingAnalytics}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium transition-colors self-start sm:self-auto"
          >
            <RefreshCw size={13} className={loadingAnalytics ? "animate-spin" : ""} />
            <span>Perbarui Statistik</span>
          </button>
        </div>

        {/* 4 Visitor Summary Pills */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium">Total Pengunjung</span>
              <Users size={14} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {loadingAnalytics && !analytics ? "—" : analytics?.uniqueVisitors ?? 0}
            </p>
            <span className="text-[11px] text-slate-400">Orang mengunjungi web</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium">Total Halaman Dilihat</span>
              <Eye size={14} className="text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {loadingAnalytics && !analytics ? "—" : analytics?.totalViews ?? 0}
            </p>
            <span className="text-[11px] text-slate-400">Total page views</span>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
            <div className="flex items-center justify-between text-xs text-blue-700">
              <span className="font-medium">Pengunjung Hari Ini</span>
              <Users size={14} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-950 mt-1.5 tabular-nums">
              {loadingAnalytics && !analytics ? "—" : analytics?.todayVisitors ?? 0}
            </p>
            <span className="text-[11px] text-blue-600/80">Pengunjung unik hari ini</span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
            <div className="flex items-center justify-between text-xs text-emerald-700">
              <span className="font-medium">Kunjungan Hari Ini</span>
              <Globe size={14} className="text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-950 mt-1.5 tabular-nums">
              {loadingAnalytics && !analytics ? "—" : analytics?.todayViews ?? 0}
            </p>
            <span className="text-[11px] text-emerald-600/80">Page views hari ini</span>
          </div>
        </div>

        {/* 7-Day Bar Chart + Top Pages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
          {/* Bar Chart: 7 Hari Terakhir */}
          <div className="lg:col-span-7 p-4 rounded-xl border border-slate-100 bg-slate-50/60 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-800">
                Grafik Kunjungan 7 Hari Terakhir
              </span>
              <span className="text-[11px] text-slate-400">Views per hari</span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
              {(analytics?.last7Days || []).map((day) => {
                const heightPct = day.views > 0 ? Math.max(12, Math.round((day.views / maxDailyViews) * 100)) : 6
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[10px] font-semibold text-slate-600 tabular-nums opacity-80 group-hover:opacity-100">
                      {day.views}
                    </span>
                    <div className="w-full max-w-[32px] bg-slate-200/70 rounded-t-md h-20 flex items-end overflow-hidden">
                      <div
                        className={`w-full rounded-t-md transition-all duration-500 ${
                          day.views > 0 ? "bg-blue-600 group-hover:bg-blue-500" : "bg-slate-300/60"
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${day.label}: ${day.views} views (${day.visitors} pengunjung)`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 truncate max-w-full">
                      {day.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Top Visited Pages */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-slate-100 bg-slate-50/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Halaman Paling Sering Dikunjungi</span>
              <span className="text-[11px] text-slate-400">Views</span>
            </div>

            {analytics?.topPages && analytics.topPages.length > 0 ? (
              <div className="space-y-2.5">
                {analytics.topPages.map((page) => {
                  const widthPct = Math.max(8, Math.round((page.views / maxPageViews) * 100))
                  return (
                    <div key={page.path} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 truncate max-w-[190px]">
                          {page.path === "/" ? "/ (Beranda)" : page.path}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                          {page.views} ({page.visitors} org)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-slate-900"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">
                Belum ada data kunjungan tercatat. Kunjungi halaman publik untuk mulai merekam statistik.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Section: Recent Uploads & Quick System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Uploads */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Foto Portofolio Terbaru
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Karya foto yang saat ini tampil di halaman publik galeri
              </p>
            </div>
            <button
              onClick={() => onNavigateTab("portfolio")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Lihat Semua
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {data.portfolio.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="group relative rounded-lg overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]"
              >
                {item.src && item.src !== "mockup" ? (
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 50vw, 20vw"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0d121c] flex items-center justify-center text-[10px] font-semibold text-blue-300">
                    UI/UX Mockup
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-2.5 text-white">
                  <span className="text-[10px] font-semibold text-blue-300 uppercase tracking-wider">
                    {item.category}
                  </span>
                  <p className="text-xs font-bold leading-tight truncate">{item.title}</p>
                  <p className="text-[10px] text-slate-300 truncate">{item.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Quick Links Status */}
        <div className="space-y-4">
          {/* Active Direct Links List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Direct Links Terpasang
              </h3>
              <button
                onClick={() => onNavigateTab("links")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Edit
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">Instagram</span>
                <span className="text-slate-500 font-sans truncate max-w-[150px]">
                  {data.settings.instagram || "Belum diatur"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">GitHub</span>
                <span className="text-slate-500 font-sans truncate max-w-[150px]">
                  {data.settings.github || "Belum diatur"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">Email</span>
                <span className="text-slate-500 font-sans truncate max-w-[150px]">
                  {data.settings.email || "Belum diatur"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">WhatsApp</span>
                <span className="text-slate-500 font-sans truncate max-w-[150px]">
                  +{data.settings.whatsapp || "Belum diatur"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

