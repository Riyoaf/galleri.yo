"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import {
  Plus,
  Trash2,
  Edit2,
  Upload,
  X,
  Check,
  AlertCircle,
  Briefcase,
  ChevronUp,
  ChevronDown,
  Calendar,
  Building2,
  FileText,
} from "lucide-react"
import { ExperienceItem, SiteData } from "@/lib/use-site-data"

interface ExperiencesManagerProps {
  data: SiteData
  onAdd: (item: Omit<ExperienceItem, "id">) => Promise<boolean>
  onUpdate: (id: string, item: Partial<ExperienceItem>) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
  onReorder: (reordered: ExperienceItem[]) => Promise<boolean>
  uploadPhoto: (file: File) => Promise<string>
}

export function ExperiencesManager({
  data,
  onAdd,
  onUpdate,
  onDelete,
  onReorder,
  uploadPhoto,
}: ExperiencesManagerProps) {
  const experiences = data.experiences || []

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ExperienceItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  // Form Fields
  const [formStep, setFormStep] = useState("")
  const [formRole, setFormRole] = useState("")
  const [formCompany, setFormCompany] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [formImage, setFormImage] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState("")
  const [formError, setFormError] = useState("")

  const fileInputRef = useRef<HTMLInputElement>(null)

  const openAddModal = () => {
    setEditingItem(null)
    const nextNum = String(experiences.length + 1).padStart(2, "0")
    setFormStep(`${nextNum}, ${new Date().getFullYear()}`)
    setFormRole("")
    setFormCompany("")
    setFormDescription("")
    setFormImage("")
    setSelectedFile(null)
    setPreviewUrl("")
    setFormError("")
    setIsModalOpen(true)
  }

  const openEditModal = (item: ExperienceItem) => {
    setEditingItem(item)
    setFormStep(item.step || "")
    setFormRole(item.role)
    setFormCompany(item.company || "")
    setFormDescription(item.description)
    setFormImage(item.image)
    setSelectedFile(null)
    setPreviewUrl(item.image)
    setFormError("")
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
    setSelectedFile(null)
    setPreviewUrl("")
    setFormError("")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setFormError("Ukuran file maksimal 8MB")
        return
      }
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      setFormError("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError("")

    if (!formRole.trim()) {
      setFormError("Posisi / Role wajib diisi")
      return
    }

    if (!formDescription.trim()) {
      setFormError("Deskripsi pengalaman wajib diisi")
      return
    }

    setIsSubmitting(true)

    try {
      let finalImageUrl = formImage

      if (selectedFile) {
        finalImageUrl = await uploadPhoto(selectedFile)
      } else if (!finalImageUrl) {
        // Fallback default image from existing uploads
        finalImageUrl = "/uploads/shot_1793986459853_edit_ps.jpg"
      }

      const payload = {
        step: formStep.trim() || `0${experiences.length + 1}`,
        role: formRole.trim(),
        company: formCompany.trim(),
        period: formStep.trim(),
        description: formDescription.trim(),
        image: finalImageUrl,
      }

      if (editingItem) {
        await onUpdate(editingItem.id, payload)
      } else {
        await onAdd(payload)
      }

      closeModal()
    } catch (err: any) {
      setFormError(err?.message || "Gagal menyimpan riwayat pengalaman")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await onDelete(id)
      setDeleteConfirmId(null)
    } catch (err) {
      console.error("Gagal menghapus pengalaman:", err)
    }
  }

  const handleMoveUp = async (index: number) => {
    if (index <= 0) return
    const reordered = [...experiences]
    const temp = reordered[index]
    reordered[index] = reordered[index - 1]
    reordered[index - 1] = temp
    await onReorder(reordered)
  }

  const handleMoveDown = async (index: number) => {
    if (index >= experiences.length - 1) return
    const reordered = [...experiences]
    const temp = reordered[index]
    reordered[index] = reordered[index + 1]
    reordered[index + 1] = temp
    await onReorder(reordered)
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
            <Briefcase size={20} className="text-blue-600" />
            Riwayat Pengalaman Kerja
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Data ini tampil pada halaman Profil Kreator dengan tata letak timeline editorial sesuai referensi visual.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-all shadow-xs hover:shadow-md cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Tambah Pengalaman</span>
        </button>
      </div>

      {/* Experience List */}
      {experiences.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
            <Briefcase size={24} />
          </div>
          <h3 className="font-semibold text-neutral-900 text-sm">Belum Ada Pengalaman Kerja</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Klik tombol &quot;Tambah Pengalaman&quot; di atas untuk memasukkan riwayat karier, peran visual, atau proyek penting Anda.
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Tambah Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {experiences.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs hover:shadow-md transition-shadow"
            >
              {/* Left Details */}
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* Photo Thumbnail */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0 border border-neutral-200">
                  <Image
                    src={item.image}
                    alt={item.role}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>

                {/* Text Content */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[11px] border border-blue-200">
                      {item.step}
                    </span>
                    {item.company && (
                      <span className="text-xs text-neutral-500 font-medium flex items-center gap-1">
                        <Building2 size={12} className="text-neutral-400" />
                        {item.company}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-neutral-900 text-sm sm:text-base leading-snug">
                    {item.role}
                  </h3>

                  <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Right Action Buttons */}
              <div className="flex items-center gap-1.5 self-end md:self-center border-t md:border-t-0 pt-2 md:pt-0 w-full md:w-auto justify-end">
                {/* Move Up */}
                <button
                  onClick={() => handleMoveUp(idx)}
                  disabled={idx === 0}
                  title="Pindah ke Atas"
                  className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronUp size={16} />
                </button>

                {/* Move Down */}
                <button
                  onClick={() => handleMoveDown(idx)}
                  disabled={idx === experiences.length - 1}
                  title="Pindah ke Bawah"
                  className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronDown size={16} />
                </button>

                {/* Edit */}
                <button
                  onClick={() => openEditModal(item)}
                  title="Edit Pengalaman"
                  className="p-2 rounded-lg text-neutral-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <Edit2 size={16} />
                </button>

                {/* Delete */}
                {deleteConfirmId === item.id ? (
                  <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-200">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100 rounded transition-colors"
                    >
                      Hapus
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="p-1 text-neutral-500 hover:text-neutral-800"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(item.id)}
                    title="Hapus"
                    className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add / Edit Experience */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-neutral-100 animate-in fade-in zoom-in-95 duration-200 my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <h3 className="font-bold text-neutral-900 text-base">
                {editingItem ? "Edit Pengalaman Kerja" : "Tambah Pengalaman Kerja Baru"}
              </h3>
              <button
                onClick={closeModal}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Step / Period Badge */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                  <Calendar size={13} className="text-blue-600" />
                  Label Step &amp; Periode
                </label>
                <input
                  type="text"
                  value={formStep}
                  onChange={(e) => setFormStep(e.target.value)}
                  placeholder="Contoh: 01, 2024 - Sekarang atau 01, Week 1"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                />
                <p className="text-[10px] text-neutral-400">
                  Format rekomendasi: nomor urut dan tahun (misal: 01, 2024 - Sekarang).
                </p>
              </div>

              {/* Role / Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                  <Briefcase size={13} className="text-blue-600" />
                  Posisi / Peran Utama <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  placeholder="Contoh: Founder & Creative Visual Director"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                />
              </div>

              {/* Company / Institution */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                  <Building2 size={13} className="text-blue-600" />
                  Perusahaan / Instansi / Klien
                </label>
                <input
                  type="text"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  placeholder="Contoh: galleri.yo Studio"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                  <FileText size={13} className="text-blue-600" />
                  Deskripsi Pengalaman &amp; Kontribusi <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ceritakan peran, tanggung jawab, dan pencapaian Anda secara ringkas dan elegan..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all resize-none"
                />
              </div>

              {/* Photo Upload / Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700">
                  Foto Dokumentasi Karya / Proyek
                </label>
                
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                    <Image
                      src={previewUrl}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-white text-neutral-900 text-xs font-semibold hover:bg-neutral-100 transition-colors"
                      >
                        Ganti Foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-neutral-200 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-neutral-50 hover:bg-blue-50/30"
                  >
                    <Upload size={24} className="mx-auto text-neutral-400 mb-1" />
                    <p className="text-xs font-semibold text-neutral-700">Pilih Foto Karya</p>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Format JPG, PNG, atau WebP (Maks 8MB)</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-medium text-neutral-600 hover:text-neutral-900 rounded-xl hover:bg-neutral-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-all shadow-xs cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Menyimpan...</span>
                  ) : (
                    <>
                      <Check size={14} />
                      <span>{editingItem ? "Simpan Perubahan" : "Tambahkan"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

