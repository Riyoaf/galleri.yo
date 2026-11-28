"use client"

import { useState, useEffect } from "react"
import {
  Link2,
  Instagram,
  Github,
  Mail,
  Phone,
  MessageSquare,
  Linkedin,
  Globe,
  MapPin,
  Check,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react"
import { SiteData, SiteSettings, getEmailComposeUrl } from "@/lib/use-site-data"

interface LinksManagerProps {
  data: SiteData
  onUpdateSettings: (settings: Partial<SiteSettings>) => Promise<boolean>
}

export function LinksManager({ data, onUpdateSettings }: LinksManagerProps) {
  const [instagram, setInstagram] = useState(data.settings.instagram)
  const [github, setGithub] = useState(data.settings.github)
  const [email, setEmail] = useState(data.settings.email)
  const [whatsapp, setWhatsapp] = useState(data.settings.whatsapp)
  const [whatsappMessage, setWhatsappMessage] = useState(data.settings.whatsappMessage)
  const [linkedin, setLinkedin] = useState(data.settings.linkedin)
  const [website, setWebsite] = useState(data.settings.website)
  const [phone, setPhone] = useState(data.settings.phone)
  const [location, setLocation] = useState(data.settings.location)

  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    setInstagram(data.settings.instagram)
    setGithub(data.settings.github)
    setEmail(data.settings.email)
    setWhatsapp(data.settings.whatsapp)
    setWhatsappMessage(data.settings.whatsappMessage)
    setLinkedin(data.settings.linkedin)
    setWebsite(data.settings.website)
    setPhone(data.settings.phone)
    setLocation(data.settings.location)
  }, [data.settings])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveSuccess(false)

    try {
      await onUpdateSettings({
        instagram: instagram.trim(),
        github: github.trim(),
        email: email.trim(),
        whatsapp: whatsapp.replace(/[^0-9]/g, "").trim(),
        whatsappMessage: whatsappMessage.trim(),
        linkedin: linkedin.trim(),
        website: website.trim(),
        phone: phone.trim(),
        location: location.trim(),
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 4000)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    setInstagram(data.settings.instagram)
    setGithub(data.settings.github)
    setEmail(data.settings.email)
    setWhatsapp(data.settings.whatsapp)
    setWhatsappMessage(data.settings.whatsappMessage)
    setLinkedin(data.settings.linkedin)
    setWebsite(data.settings.website)
    setPhone(data.settings.phone)
    setLocation(data.settings.location)
  }

  // Construct live test URL for WhatsApp
  const waTestUrl = `https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}${
    whatsappMessage ? `?text=${encodeURIComponent(whatsappMessage)}` : ""
  }`

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Link Direct &amp; Kontak Sistem
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ubah link profil Instagram, GitHub, email, dan WhatsApp langsung dari sini tanpa perlu mengedit kode sumber website secara manual.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all"
          >
            Reset Isian
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 active:scale-95"
          >
            <Save size={14} />
            <span>{isSaving ? "Menyimpan..." : "Simpan Semua Link"}</span>
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {saveSuccess && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={18} className="text-blue-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold">Berhasil Disimpan!</span> Seluruh link direct dan informasi kontak telah diperbarui dan langsung aktif di website publik.
            </div>
          </div>
          <a
            href="/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900"
          >
            Cek Halaman Publik
          </a>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Social Media Direct Links Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-sans">
                1. Media Sosial &amp; Profil Developer
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tautan yang akan dibuka saat pengunjung menekan tombol profil di galeri atau navbar
              </p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
              <Link2 size={16} />
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Instagram */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Instagram size={14} className="text-blue-600" />
                  <span>Link Direct Instagram</span>
                </label>
                {instagram && (
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Uji Buka Link
                  </a>
                )}
              </div>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/username"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Digunakan pada navbar, footer, dan kartu profil kreator.
              </p>
            </div>

            {/* GitHub */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Github size={14} className="text-slate-900" />
                  <span>Link Direct GitHub</span>
                </label>
                {github && (
                  <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Uji Buka Link
                  </a>
                )}
              </div>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* LinkedIn */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Linkedin size={14} className="text-blue-700" />
                  <span>Link Direct LinkedIn</span>
                </label>
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Uji Buka Link
                  </a>
                )}
              </div>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Portfolio Website Domain */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Globe size={14} className="text-blue-600" />
                  <span>Link Domain Portofolio</span>
                </label>
                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Uji Buka Link
                  </a>
                )}
              </div>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://galleriyo.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp & Email Direct Booking Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-sans">
                2. Kontak Direct WhatsApp &amp; Email
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mengontrol tombol "Hubungi Kami" pada navbar liquid-glass dan bar kontak utama
              </p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Phone size={16} />
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* WhatsApp Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-800">
                    Nomor WhatsApp Direct (Format Internasional) *
                  </label>
                  {whatsapp && (
                    <a
                      href={waTestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                    >
                      Uji Buka WA
                    </a>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-sans font-bold text-slate-400">
                    +
                  </span>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="6281234567890"
                    className="w-full pl-7 pr-3 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    required
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Gunakan kode negara tanpa spasi atau tanda plus (contoh: 6281234567890).
                </p>
              </div>

              {/* Display Phone Number */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Teks Tampilan Telepon
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812 3456 7890"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Format yang terbaca rapi oleh manusia di bagian footer &amp; profil.
                </p>
              </div>
            </div>

            {/* WhatsApp Pre-filled Message */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Template Pesan Otomatis WhatsApp
              </label>
              <input
                type="text"
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                placeholder="Halo galleri.yo, saya tertarik untuk booking sesi foto"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Pesan awal yang otomatis terisi ketika klien membuka WhatsApp melalui tombol "Hubungi Kami".
              </p>
            </div>

            {/* Email Address */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Mail size={14} className="text-blue-600" />
                  <span>Alamat Email Utama *</span>
                </label>
                {email && (
                  <a
                    href={getEmailComposeUrl(email)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Uji Buka Mail
                  </a>
                )}
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="riyoandika.febriyan@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                required
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Lokasi Domisili / Studio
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
        </div>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 active:scale-95"
          >
            <Save size={15} />
            <span>{isSaving ? "Menyimpan Perubahan..." : "Simpan Semua Link"}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

