"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import { Film, Plus, Trash2, Upload, MapPin, Tag, Check, X, AlertCircle } from "lucide-react"
import { HeroSlide, SiteData } from "@/lib/use-site-data"

interface SlidesManagerProps {
  data: SiteData
  onAddSlide: (slide: Omit<HeroSlide, "id">) => Promise<boolean>
  onDeleteSlide: (id: string) => Promise<boolean>
  uploadPhoto: (file: File) => Promise<string>
}

export function SlidesManager({ data, onAddSlide, onDeleteSlide, uploadPhoto }: SlidesManagerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formLabel, setFormLabel] = useState("")
  const [formLocation, setFormLocation] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setError("")
    const reader = new FileReader()
    reader.onload = () => setPreviewUrl(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formLabel.trim() || !formLocation.trim() || !selectedFile) {
      setError("Semua bidang dan foto wajib diisi.")
      return
    }

    setIsSubmitting(true)
    setError("")
    try {
      const url = await uploadPhoto(selectedFile)
      await onAddSlide({
        src: url,
        label: formLabel.trim(),
        location: formLocation.trim(),
      })
      setIsModalOpen(false)
      setFormLabel("")
      setFormLocation("")
      setSelectedFile(null)
      setPreviewUrl("")
    } catch (err: any) {
      setError(err?.message || "Gagal menambahkan slide")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Hero Slideshow Portofolio
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola slide foto besar yang berputar otomatis di panel sisi kiri halaman Portofolio.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
        >
          <Plus size={15} />
          <span>Tambah Slide Baru</span>
        </button>
      </div>

      {/* Slide Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs hover:border-slate-300 transition-all flex flex-col group"
          >
            <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
              <Image
                src={slide.src}
                alt={slide.label}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-sans font-semibold">
                Slide #{index + 1}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-tight">{slide.label}</h3>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <MapPin size={12} className="text-slate-400 shrink-0" />
                  <span>{slide.location}</span>
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-sans truncate max-w-[170px]">
                  {slide.src}
                </span>

                <button
                  onClick={() => onDeleteSlide(slide.id)}
                  disabled={data.heroSlides.length <= 1}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors"
                  title={data.heroSlides.length <= 1 ? "Minimal 1 slide harus ada" : "Hapus Slide"}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Slide Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Tambah Slide Hero</h3>
                <p className="text-xs text-slate-500 mt-0.5">Unggah foto landscape untuk slideshow</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Foto Slide
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                    <Image src={previewUrl} alt="Preview slide" fill className="object-cover" />
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold"
                      >
                        Ganti Foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 rounded-xl p-6 text-center cursor-pointer transition-colors space-y-1.5"
                  >
                    <Upload size={18} className="mx-auto text-blue-600" />
                    <p className="text-xs font-semibold text-slate-800">Pilih foto slide</p>
                    <p className="text-[11px] text-slate-400">Rekomendasi rasio portrait atau 4:5</p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Label Judul Slide *
                </label>
                <input
                  type="text"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="Contoh: Tokyo Street"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lokasi Pengambilan *
                </label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="Contoh: Shibuya, Tokyo"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Tambahkan Slide"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

