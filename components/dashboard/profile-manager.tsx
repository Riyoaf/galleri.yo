"use client"

import { useState, useEffect } from "react"
import { User, CheckCircle2, Save, GraduationCap, MapPin, Sparkles } from "lucide-react"
import { SiteData, SiteSettings } from "@/lib/use-site-data"

interface ProfileManagerProps {
  data: SiteData
  onUpdateSettings: (settings: Partial<SiteSettings>) => Promise<boolean>
}

export function ProfileManager({ data, onUpdateSettings }: ProfileManagerProps) {
  const [creatorName, setCreatorName] = useState(data.settings.creatorName)
  const [tagline, setTagline] = useState(data.settings.tagline)
  const [bio, setBio] = useState(data.settings.bio)
  const [education, setEducation] = useState(data.settings.education)
  const [location, setLocation] = useState(data.settings.location)
  const [openToCollaboration, setOpenToCollaboration] = useState(data.settings.openToCollaboration)

  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    setCreatorName(data.settings.creatorName)
    setTagline(data.settings.tagline)
    setBio(data.settings.bio)
    setEducation(data.settings.education)
    setLocation(data.settings.location)
    setOpenToCollaboration(data.settings.openToCollaboration)
  }, [data.settings])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveSuccess(false)
    try {
      await onUpdateSettings({
        creatorName: creatorName.trim(),
        tagline: tagline.trim(),
        bio: bio.trim(),
        education: education.trim(),
        location: location.trim(),
        openToCollaboration,
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 4000)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Profil &amp; Kredensial Kreator
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola nama profil, biografi singkat, kredensial pendidikan, dan ketersediaan kolaborasi.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
        >
          <Save size={14} />
          <span>{isSaving ? "Menyimpan..." : "Simpan Profil"}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center gap-2.5 text-xs animate-in fade-in duration-200">
          <CheckCircle2 size={18} className="text-blue-600 shrink-0" />
          <span className="font-semibold">Profil berhasil diperbarui dan disinkronkan ke halaman Profil Kreator!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Nama Lengkap Kreator *
              </label>
              <input
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                placeholder="Riyo Andika Febriyan"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Headline / Tagline Profesional *
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Visual Creator & UI/UX Designer"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Biografi Naratif *
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan latar belakang, dedikasi, dan pendekatan kreatif Anda..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Kredensial Pendidikan
              </label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="Universitas Udayana • TI"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Lokasi Domisili
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Denpasar, Bali • Indonesia"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Toggle Collaboration */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Status Ketersediaan Kolaborasi</p>
              <p className="text-[11px] text-slate-500">
                Menampilkan badge hijau "Open to Collaborations" pada profil publik
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenToCollaboration(!openToCollaboration)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                openToCollaboration ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  openToCollaboration ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

