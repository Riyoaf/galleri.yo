"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  LayoutDashboard,
  Image as ImageIcon,
  Film,
  Link2,
  User,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  RefreshCw,
  Briefcase,
} from "lucide-react"
import { useSiteData } from "@/lib/use-site-data"
import { OverviewStats } from "@/components/dashboard/overview-stats"
import { PortfolioManager } from "@/components/dashboard/portfolio-manager"
import { SlidesManager } from "@/components/dashboard/slides-manager"
import { LinksManager } from "@/components/dashboard/links-manager"
import { ProfileManager } from "@/components/dashboard/profile-manager"
import { ExperiencesManager } from "@/components/dashboard/experiences-manager"

type DashboardTab = "overview" | "portfolio" | "slides" | "experiences" | "links" | "profile"

export function DashboardLayout() {
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search).get("tab")
      if (p === "portfolio" || p === "slides" || p === "links" || p === "profile") {
        return p
      }
    }
    return "overview"
  })
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [initialUploadTriggered, setInitialUploadTriggered] = useState(false)

  const {
    data,
    loading,
    saving,
    refresh,
    updateSettings,
    addPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
    addHeroSlide,
    deleteHeroSlide,
    addExperience,
    updateExperience,
    deleteExperience,
    reorderExperiences,
    uploadPhoto,
  } = useSiteData()

  const navItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "portfolio",
      label: "Portofolio",
      icon: ImageIcon,
      badge: `${data.portfolio.length}`,
    },
    {
      id: "slides",
      label: "Hero Slides",
      icon: Film,
      badge: `${data.heroSlides.length}`,
    },
    {
      id: "experiences",
      label: "Pengalaman Kerja",
      icon: Briefcase,
      badge: `${(data.experiences || []).length}`,
    },
    {
      id: "links",
      label: "Link & Kontak",
      icon: Link2,
      badge: null,
    },
    {
      id: "profile",
      label: "Profil Kreator",
      icon: User,
      badge: null,
    },
  ]

  const tabLabels: Record<DashboardTab, string> = {
    overview: "Overview Sistem",
    portfolio: "Manajemen Portofolio & Foto",
    slides: "Hero Slideshow",
    experiences: "Riwayat Pengalaman Kerja",
    links: "Link Direct & Kontak",
    profile: "Profil & Kredensial Kreator",
  }

  const handleOpenUploadFromOverview = () => {
    setActiveTab("portfolio")
    setInitialUploadTriggered(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center space-y-3 font-sans">
        <div className="w-9 h-9 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-sans font-medium tracking-wider text-slate-400">MEMUAT DASHBOARD GALLERI.YO...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex font-sans antialiased">
      {/* LEFT SIDEBAR - Dark Slate / Black Theme matching reference */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#090D16] border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header with Brand */}
        <div>
          <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center p-1.5 shadow-sm">
                <Image
                  src="/logo-icon.png"
                  alt="galleri.yo"
                  width={22}
                  height={22}
                  className="w-full h-full object-contain filter brightness-0 invert"
                />
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight text-white block leading-none">
                  galleri<span className="text-blue-500">.yo</span>
                </span>
                <span className="text-[10px] uppercase font-sans font-medium tracking-wider text-slate-400 block mt-0.5">
                  Management Console
                </span>
              </div>
            </div>

            {/* Close button on mobile */}
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Section */}
          <div className="px-3 py-4 space-y-5">
            <div>
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-sans mb-1.5">
                Manajemen Konten
              </p>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = activeTab === item.id
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as DashboardTab)
                        setMobileSidebarOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all ${
                        isActive
                          ? "bg-blue-600 text-white shadow-xs font-semibold"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon size={15} className={`shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold shrink-0 ${
                            isActive
                              ? "bg-blue-700/90 text-blue-100"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Quick Public Links */}
            <div>
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-sans mb-1.5">
                Halaman Publik
              </p>
              <div className="space-y-0.5 text-xs">
                <Link
                  href="/portfolio"
                  target="_blank"
                  className="block px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors truncate"
                >
                  Portofolio Galeri
                </Link>
                <Link
                  href="/profile"
                  target="_blank"
                  className="block px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors truncate"
                >
                  Profil Kreator
                </Link>
                <Link
                  href="/brand"
                  target="_blank"
                  className="block px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors truncate"
                >
                  Brand Studio
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Footer: Admin Identity */}
        <div className="p-3 border-t border-slate-800/80">
          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                RAF
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate leading-tight">
                  {data.settings.creatorName}
                </p>
                <p className="text-[10px] text-slate-400 font-medium truncate">
                  Administrator
                </p>
              </div>
            </div>
            <button
              onClick={async () => {
                try {
                  await fetch("/api/auth/logout", { method: "POST" })
                } finally {
                  window.location.href = "/login"
                }
              }}
              title="Keluar / Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop on mobile */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* MAIN CONTAINER */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full overflow-hidden">
        {/* TOP HEADER BAR - Crisp White */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shadow-2xs">
          {/* Left: Mobile Toggle & Breadcrumbs */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Buka Menu"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium hidden sm:inline">Dashboard</span>
              <span className="text-slate-300 hidden sm:inline font-normal">/</span>
              <span className="font-bold text-slate-900">{tabLabels[activeTab]}</span>
            </div>
          </div>

          {/* Right: Status Indicator, Refresh & Public Link */}
          <div className="flex items-center gap-3">
            {/* Sync Status Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold">
              <span
                className={`w-2 h-2 rounded-full ${
                  saving ? "bg-amber-500 animate-spin" : "bg-emerald-500"
                }`}
              />
              <span>{saving ? "Menyimpan Data..." : "Sistem Online"}</span>
            </div>

            <button
              onClick={() => refresh()}
              title="Muat Ulang Data"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <RefreshCw size={15} className={saving ? "animate-spin" : ""} />
            </button>

            <Link
              href="/portfolio"
              target="_blank"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-2xs"
            >
              Lihat Website
            </Link>
          </div>
        </header>

        {/* MAIN BODY CONTENT */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "overview" && (
            <OverviewStats
              data={data}
              onNavigateTab={(tab) => setActiveTab(tab as DashboardTab)}
              onOpenUpload={handleOpenUploadFromOverview}
            />
          )}

          {activeTab === "portfolio" && (
            <PortfolioManager
              data={data}
              onAdd={addPortfolioItem}
              onUpdate={updatePortfolioItem}
              onDelete={deletePortfolioItem}
              uploadPhoto={uploadPhoto}
              isInitialUploadOpen={initialUploadTriggered}
              onCloseInitialUpload={() => setInitialUploadTriggered(false)}
            />
          )}

          {activeTab === "slides" && (
            <SlidesManager
              data={data}
              onAddSlide={addHeroSlide}
              onDeleteSlide={deleteHeroSlide}
              uploadPhoto={uploadPhoto}
            />
          )}

          {activeTab === "experiences" && (
            <ExperiencesManager
              data={data}
              onAdd={addExperience}
              onUpdate={updateExperience}
              onDelete={deleteExperience}
              onReorder={reorderExperiences}
              uploadPhoto={uploadPhoto}
            />
          )}

          {activeTab === "links" && (
            <LinksManager data={data} onUpdateSettings={updateSettings} />
          )}

          {activeTab === "profile" && (
            <ProfileManager data={data} onUpdateSettings={updateSettings} />
          )}
        </main>
      </div>
    </div>
  )
}
