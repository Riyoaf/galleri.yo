"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import fallbackSiteData from "@/data/site-data.json"

export interface SiteSettings {
  creatorName: string
  tagline: string
  bio: string
  email: string
  phone: string
  whatsapp: string
  whatsappMessage: string
  instagram: string
  github: string
  linkedin: string
  website: string
  location: string
  education: string
  openToCollaboration: boolean
}

export interface PortfolioItem {
  id: string
  title: string
  src: string
  category: string
  subtitle: string
  description?: string
  tags?: string[]
  images?: string[]
  figmaUrl?: string
  githubUrl?: string
  createdAt?: string
}

export interface HeroSlide {
  id: string
  src: string
  label: string
  location: string
}

export interface ExperienceItem {
  id: string
  step: string
  role: string
  company: string
  period?: string
  description: string
  image: string
}

export interface SiteData {
  settings: SiteSettings
  categories: string[]
  heroSlides: HeroSlide[]
  portfolio: PortfolioItem[]
  experiences?: ExperienceItem[]
}

const DEFAULT_DATA: SiteData = fallbackSiteData as unknown as SiteData

export function getEmailComposeUrl(
  rawEmail?: string,
  subject = "Kolaborasi / Pertanyaan - galleri.yo"
): string {
  const cleanEmail = (rawEmail || "febrianrio886@gmail.com")
    .replace(/^mailto:/i, "")
    .trim()
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cleanEmail)}&su=${encodeURIComponent(subject)}`
}

const STORAGE_KEY = "galleriyo_site_data_v2"

export function useSiteData(initialData?: SiteData | null) {
  const router = useRouter()
  const [data, setData] = useState<SiteData>(() => initialData || DEFAULT_DATA)
  const [loading, setLoading] = useState(!initialData)
  const [saving, setSaving] = useState(false)

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/site-data?t=${Date.now()}`, { cache: "no-store" })
      if (res.ok) {
        const json = await res.json()
        setData(json)
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(json))
        }
      } else {
        // Fallback to localStorage if API fails
        if (typeof window !== "undefined") {
          const cached = localStorage.getItem(STORAGE_KEY)
          if (cached) setData(JSON.parse(cached))
        }
      }
    } catch {
      if (typeof window !== "undefined") {
        const cached = localStorage.getItem(STORAGE_KEY)
        if (cached) setData(JSON.parse(cached))
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Auto-sync across components & open tabs when site-data is saved
  useEffect(() => {
    if (typeof window === "undefined") return
    const handleSync = () => {
      fetchData()
    }
    window.addEventListener("galleriyo:site-data-updated", handleSync)
    let bc: BroadcastChannel | null = null
    if ("BroadcastChannel" in window) {
      bc = new BroadcastChannel("galleriyo_site_data_sync")
      bc.onmessage = () => {
        fetchData()
      }
    }
    return () => {
      window.removeEventListener("galleriyo:site-data-updated", handleSync)
      if (bc) bc.close()
    }
  }, [fetchData])

  // Save updated data & automatically refresh server/client state
  const persist = async (nextData: SiteData) => {
    setData(nextData)
    setSaving(true)
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
    }
    try {
      const res = await fetch("/api/site-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextData),
      })
      if (!res.ok) throw new Error("Gagal menyimpan ke server")

      // Automatically re-fetch canonical server data & refresh Next.js App Router
      await fetchData()
      router.refresh()

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("galleriyo:site-data-updated"))
        if ("BroadcastChannel" in window) {
          const bc = new BroadcastChannel("galleriyo_site_data_sync")
          bc.postMessage({ updatedAt: Date.now() })
          bc.close()
        }
      }

      return true
    } catch (err) {
      console.warn("Server save error, saved to local storage:", err)
      return true
    } finally {
      setSaving(false)
    }
  }

  // Update Settings
  const updateSettings = async (partial: Partial<SiteSettings>) => {
    const nextData: SiteData = {
      ...data,
      settings: { ...data.settings, ...partial },
    }
    return persist(nextData)
  }

  // Add Portfolio Item
  const addPortfolioItem = async (item: Omit<PortfolioItem, "id">) => {
    const newItem: PortfolioItem = {
      ...item,
      id: `work-${Date.now()}`,
      createdAt: item.createdAt || new Date().toISOString().split("T")[0],
    }
    const nextData: SiteData = {
      ...data,
      portfolio: [newItem, ...data.portfolio],
    }
    return persist(nextData)
  }

  // Update Portfolio Item
  const updatePortfolioItem = async (id: string, item: Partial<PortfolioItem>) => {
    const nextData: SiteData = {
      ...data,
      portfolio: data.portfolio.map((p) => (p.id === id ? { ...p, ...item } : p)),
    }
    return persist(nextData)
  }

  // Delete Portfolio Item
  const deletePortfolioItem = async (id: string) => {
    const nextData: SiteData = {
      ...data,
      portfolio: data.portfolio.filter((p) => p.id !== id),
    }
    return persist(nextData)
  }

  // Add Hero Slide
  const addHeroSlide = async (slide: Omit<HeroSlide, "id">) => {
    const newSlide: HeroSlide = {
      ...slide,
      id: `slide-${Date.now()}`,
    }
    const nextData: SiteData = {
      ...data,
      heroSlides: [...data.heroSlides, newSlide],
    }
    return persist(nextData)
  }

  // Delete Hero Slide
  const deleteHeroSlide = async (id: string) => {
    const nextData: SiteData = {
      ...data,
      heroSlides: data.heroSlides.filter((s) => s.id !== id),
    }
    return persist(nextData)
  }

  // Add Work Experience
  const addExperience = async (item: Omit<ExperienceItem, "id">) => {
    const newExp: ExperienceItem = {
      ...item,
      id: `exp-${Date.now()}`,
    }
    const currentList = data.experiences || []
    const nextData: SiteData = {
      ...data,
      experiences: [...currentList, newExp],
    }
    return persist(nextData)
  }

  // Update Work Experience
  const updateExperience = async (id: string, item: Partial<ExperienceItem>) => {
    const currentList = data.experiences || []
    const nextData: SiteData = {
      ...data,
      experiences: currentList.map((e) => (e.id === id ? { ...e, ...item } : e)),
    }
    return persist(nextData)
  }

  // Delete Work Experience
  const deleteExperience = async (id: string) => {
    const currentList = data.experiences || []
    const nextData: SiteData = {
      ...data,
      experiences: currentList.filter((e) => e.id !== id),
    }
    return persist(nextData)
  }

  // Reorder Work Experiences
  const reorderExperiences = async (reordered: ExperienceItem[]) => {
    const nextData: SiteData = {
      ...data,
      experiences: reordered,
    }
    return persist(nextData)
  }

  // Upload Photo File
  const uploadPhoto = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append("file", file)
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Gagal mengunggah foto")
    }
    const json = await res.json()
    return json.url
  }

  return {
    data,
    loading,
    saving,
    refresh: fetchData,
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
  }
}

