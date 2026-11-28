"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import {
  Upload,
  Plus,
  Trash2,
  Edit2,
  Search,
  Check,
  X,
  Filter,
  Image as ImageIcon,
  Calendar,
  MapPin,
  Tag,
  AlertCircle,
  LayoutGrid,
  List as ListIcon,
} from "lucide-react"
import { PortfolioItem, SiteData } from "@/lib/use-site-data"

interface PortfolioManagerProps {
  data: SiteData
  onAdd: (item: Omit<PortfolioItem, "id">) => Promise<boolean>
  onUpdate: (id: string, item: Partial<PortfolioItem>) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
  uploadPhoto: (file: File) => Promise<string>
  isInitialUploadOpen?: boolean
  onCloseInitialUpload?: () => void
}

const CORE_CATEGORIES = ["Fotografi", "Typhograpi & Carousel", "Design", "Developer", "Videografi"]
const MAX_CAROUSEL_PHOTOS = 15
const MAX_FILE_SIZE_MB = 50

const isTypoCategory = (cat: string) =>
  ["typografi", "typography", "typhograpi & carousel", "typografi & carousel"].includes(
    (cat || "").toLowerCase()
  )

const CATEGORY_INTEGRATION_INFO: Record<string, { target: string; desc: string; badgeClass: string }> = {
  Fotografi: {
    target: "/portfolio",
    desc: "Tampil langsung di Galeri Grid Fotografi (3 kolom) halaman utama Portofolio.",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "Typhograpi & Carousel": {
    target: "/portfolio/typografi",
    desc: "Setiap item menjadi satu section ([01], [02], dst.) dengan Title, Deskripsi, Tagline Kategori, dan beberapa foto carousel.",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  Design: {
    target: "/portfolio/design",
    desc: "Tersinkronisasi dengan halaman Portofolio Design (UI/UX & Typhograpi & Carousel).",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  Developer: {
    target: "/portfolio/developer",
    desc: "Tampil langsung sebagai proyek unggulan di halaman Portofolio Developer.",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Videografi: {
    target: "/portfolio/videografi",
    desc: "Jika masih kosong, halaman Videografi menampilkan status 'Konten Belum Tersedia'. Unggah item untuk menampilkannya.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
}

export function PortfolioManager({
  data,
  onAdd,
  onUpdate,
  onDelete,
  uploadPhoto,
  isInitialUploadOpen = false,
  onCloseInitialUpload,
}: PortfolioManagerProps) {
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Semua")
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid")

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(isInitialUploadOpen)
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  // Form Fields
  const [formTitle, setFormTitle] = useState("")
  const [formSubtitle, setFormSubtitle] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [formTags, setFormTags] = useState("")
  const [formFigmaUrl, setFormFigmaUrl] = useState("")
  const [formGithubUrl, setFormGithubUrl] = useState("")
  const [formCategory, setFormCategory] = useState("Fotografi")
  const [formSrc, setFormSrc] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState("")
  const [formMultiImages, setFormMultiImages] = useState<{ src: string; file?: File }[]>([])
  const [formError, setFormError] = useState("")

  const fileInputRef = useRef<HTMLInputElement>(null)
  const multiFileInputRef = useRef<HTMLInputElement>(null)

  const openAddModal = () => {
    setEditingItem(null)
    setFormTitle("")
    setFormSubtitle("")
    setFormDescription("")
    setFormTags("")
    setFormFigmaUrl("")
    setFormGithubUrl("")
    setFormCategory(
      selectedCategory !== "Semua" && CORE_CATEGORIES.includes(selectedCategory)
        ? selectedCategory
        : "Fotografi"
    )
    setFormSrc("")
    setSelectedFile(null)
    setPreviewUrl("")
    setFormMultiImages([])
    setFormError("")
    setIsModalOpen(true)
  }

  const openEditModal = (item: PortfolioItem) => {
    setEditingItem(item)
    setFormTitle(item.title)
    setFormSubtitle(item.subtitle)
    setFormDescription(item.description || item.subtitle || "")
    setFormTags((item.tags || []).join(", "))
    setFormFigmaUrl(item.figmaUrl || "")
    setFormGithubUrl(item.githubUrl || "")
    setFormCategory(isTypoCategory(item.category) ? "Typhograpi & Carousel" : item.category)
    setFormSrc(item.src)
    setSelectedFile(null)
    setPreviewUrl(item.src && item.src !== "mockup" ? item.src : "")
    const existingMulti =
      item.images && item.images.length > 0
        ? item.images.map((s) => ({ src: s }))
        : item.src && item.src !== "mockup"
        ? [{ src: item.src }]
        : []
    setFormMultiImages(existingMulti)
    setFormError("")
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
    setSelectedFile(null)
    setPreviewUrl("")
    setFormMultiImages([])
    setFormDescription("")
    setFormTags("")
    setFormFigmaUrl("")
    setFormGithubUrl("")
    setFormError("")
    onCloseInitialUpload?.()
  }

  // Handle multi-photo selection for Typhograpi & Carousel
  const handleMultiFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    const remainingSlots = MAX_CAROUSEL_PHOTOS - formMultiImages.length
    if (remainingSlots <= 0) {
      setFormError(`Maksimal ${MAX_CAROUSEL_PHOTOS} foto untuk satu section carousel.`)
      e.target.value = ""
      return
    }
    if (files.length > remainingSlots) {
      setFormError(
        `Maksimal ${MAX_CAROUSEL_PHOTOS} foto per section carousel (tersisa ${remainingSlots} slot lagi).`
      )
      e.target.value = ""
      return
    }

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setFormError("Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.")
        e.target.value = ""
        return
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setFormError(`Ukuran setiap file maksimal ${MAX_FILE_SIZE_MB}MB.`)
        e.target.value = ""
        return
      }
    }

    setFormError("")
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        setFormMultiImages((prev) => [...prev, { src: reader.result as string, file }])
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ""
  }

  // Handle local file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setFormError("Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.")
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      setFormError("Ukuran file maksimal 15MB.")
      return
    }

    setSelectedFile(file)
    setFormError("")

    // Generate local preview URL
    const reader = new FileReader()
    reader.onload = () => {
      setPreviewUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  // Handle Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const isMultiCarousel = isTypoCategory(formCategory)
    const isRichCategory = ["Design", "Developer"].includes(formCategory) || isMultiCarousel
    const parsedTags = formTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    if (!formTitle.trim()) {
      setFormError("Judul karya wajib diisi.")
      return
    }
    if (isRichCategory) {
      if (!formDescription.trim()) {
        setFormError("Deskripsi karya wajib diisi.")
        return
      }
    } else if (!formSubtitle.trim()) {
      setFormError("Keterangan lokasi/subjudul wajib diisi.")
      return
    }
    if (isMultiCarousel) {
      if (formMultiImages.length === 0) {
        setFormError("Unggah minimal 1 foto untuk carousel section ini.")
        return
      }
    } else if (!selectedFile && !formSrc) {
      setFormError("Pilih file gambar untuk diunggah.")
      return
    }

    setIsSubmitting(true)
    setFormError("")

    try {
      let finalSrc = formSrc
      let finalImages: string[] | undefined = undefined

      if (isMultiCarousel) {
        const uploadedUrls: string[] = []
        for (const img of formMultiImages) {
          if (img.file) {
            const url = await uploadPhoto(img.file)
            uploadedUrls.push(url)
          } else {
            uploadedUrls.push(img.src)
          }
        }
        finalImages = uploadedUrls
        finalSrc = uploadedUrls[0] || ""
      } else if (selectedFile) {
        finalSrc = await uploadPhoto(selectedFile)
      }

      const payload: Omit<PortfolioItem, "id"> = {
        title: formTitle.trim(),
        subtitle: isRichCategory ? formDescription.trim() : formSubtitle.trim(),
        description: isRichCategory ? formDescription.trim() : formDescription.trim() || undefined,
        tags: parsedTags,
        images: finalImages,
        figmaUrl: formCategory === "Design" ? formFigmaUrl.trim() || undefined : undefined,
        githubUrl: formCategory === "Developer" ? formGithubUrl.trim() || undefined : undefined,
        category: formCategory,
        src: finalSrc,
        createdAt: editingItem?.createdAt || new Date().toISOString().split("T")[0],
      }

      if (editingItem) {
        await onUpdate(editingItem.id, payload)
      } else {
        await onAdd(payload)
      }

      closeModal()
    } catch (err: any) {
      setFormError(err?.message || "Terjadi kesalahan saat menyimpan karya.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter Portfolio Items
  const filteredItems = data.portfolio.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
    const itemCat = (item.category || "").toLowerCase()
    const selected = selectedCategory.toLowerCase()
    const matchesCat =
      selectedCategory === "Semua" ||
      itemCat === selected ||
      (selected === "fotografi" &&
        ![
          "videografi",
          "design",
          "developer",
          "typografi",
          "typography",
          "typhograpi & carousel",
          "typografi & carousel",
        ].includes(itemCat)) ||
      (isTypoCategory(selectedCategory) && isTypoCategory(item.category))
    return matchesSearch && matchesCat
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manajemen Portofolio &amp; Foto
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Unggah foto asli hasil jepretan Anda, atur kategori, dan sinkronkan langsung ke galeri publik.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all active:scale-95"
        >
          <Upload size={15} />
          <span>Upload Foto Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari foto berdasarkan judul atau lokasi..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Categories & View Mode */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {["Semua", ...CORE_CATEGORIES].map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="border-l border-slate-200 pl-2 hidden sm:flex items-center gap-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md ${
                viewMode === "grid"
                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="Tampilan Grid"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-md ${
                viewMode === "table"
                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="Tampilan Tabel"
            >
              <ListIcon size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 && (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <ImageIcon size={22} />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Tidak ada karya foto yang cocok</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Coba ubah kata kunci pencarian atau bersihkan filter kategori Anda.
          </p>
          <button
            onClick={() => {
              setSearch("")
              setSelectedCategory("Semua")
            }}
            className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* Grid View Mode */}
      {viewMode === "grid" && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-sm hover:border-slate-300 transition-all flex flex-col group"
            >
              {/* Photo Area */}
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                {item.src && item.src !== "mockup" ? (
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0d121c] flex flex-col items-center justify-center p-4 text-center text-white">
                    <span className="text-[10px] uppercase tracking-widest text-blue-400 font-semibold">
                      Interactive UI/UX Card
                    </span>
                    <span className="text-xs text-slate-300 mt-1 line-clamp-2">
                      {item.title}
                    </span>
                  </div>
                )}
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold uppercase tracking-wider">
                  {isTypoCategory(item.category) ? "Typhograpi & Carousel" : item.category}
                </span>
                {item.images && item.images.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-blue-600/90 backdrop-blur-xs text-white text-[10px] font-semibold">
                    {item.images.length} Foto
                  </span>
                )}
              </div>

              {/* Card Meta & Details */}
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 leading-tight truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-start gap-1 line-clamp-2">
                    {["Design", "Developer"].includes(item.category) || isTypoCategory(item.category) ? (
                      <span>{item.description || item.subtitle}</span>
                    ) : (
                      <>
                        <MapPin size={12} className="text-slate-400 shrink-0 mt-0.5" />
                        <span className="truncate">{item.subtitle}</span>
                      </>
                    )}
                  </p>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {item.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                      {item.tags.length > 3 && (
                        <span className="px-1.5 py-0.5 text-[10px] text-slate-400">
                          +{item.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-sans">
                    <Calendar size={11} />
                    {item.createdAt || "Baru saja"}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit Foto"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(item.id)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Hapus Foto"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table View Mode */}
      {viewMode === "table" && filteredItems.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                <tr>
                  <th className="py-3 px-4">Foto</th>
                  <th className="py-3 px-4">Judul Karya</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Lokasi / Subtitle</th>
                  <th className="py-3 px-4">Tanggal Unggah</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4">
                      <div className="relative w-12 h-9 rounded-md overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                        {item.src && item.src !== "mockup" ? (
                          <Image src={item.src} alt={item.title} fill sizes="48px" className="object-cover" />
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400">UI</span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">{item.title}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-200">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">{item.subtitle}</td>
                    <td className="py-2.5 px-4 font-sans text-[11px] text-slate-400">
                      {item.createdAt || "-"}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload & Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingItem ? "Edit Karya Foto" : "Unggah Foto Asli Jepretan"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editingItem
                    ? "Perbarui rincian informasi karya foto ini"
                    : "Pilih file foto dari komputer Anda dan lengkapi deskripsi"}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori &amp; Halaman Tujuan Website
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {CORE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({CATEGORY_INTEGRATION_INFO[cat]?.target || "/portfolio"})
                    </option>
                  ))}
                </select>
                {CATEGORY_INTEGRATION_INFO[formCategory] && (
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    {CATEGORY_INTEGRATION_INFO[formCategory].desc}
                  </p>
                )}
              </div>

              {/* Photo Upload Dropzone / Preview */}
              {isTypoCategory(formCategory) ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Foto-foto Carousel Section ({formMultiImages.length} / {MAX_CAROUSEL_PHOTOS} Foto) *
                    </label>
                    {formMultiImages.length < MAX_CAROUSEL_PHOTOS && (
                      <button
                        type="button"
                        onClick={() => multiFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                      >
                        <Plus size={13} />
                        <span>Tambah Foto</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={multiFileInputRef}
                    onChange={handleMultiFileChange}
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    multiple
                    className="hidden"
                  />

                  {formMultiImages.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {formMultiImages.map((img, idx) => (
                        <div
                          key={`${img.src.slice(0, 32)}-${idx}`}
                          className="relative aspect-[4/5] rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group"
                        >
                          <Image
                            src={img.src}
                            alt={`Slide ${idx + 1}`}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormMultiImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
                            title="Hapus foto ini"
                          >
                            <X size={11} />
                          </button>
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-medium">
                            #{idx + 1}
                          </span>
                        </div>
                      ))}
                      {formMultiImages.length < MAX_CAROUSEL_PHOTOS && (
                        <button
                          type="button"
                          onClick={() => multiFileInputRef.current?.click()}
                          className="aspect-[4/5] rounded-lg border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-blue-600 transition-colors"
                        >
                          <Plus size={18} />
                          <span className="text-[10px] font-semibold">Tambah</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      onClick={() => multiFileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 rounded-xl p-7 text-center cursor-pointer transition-colors space-y-2"
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
                        <Upload size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Klik untuk memilih beberapa foto sekaligus untuk carousel
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Maksimal {MAX_CAROUSEL_PHOTOS} foto per section (JPG, PNG, WEBP, Maks {MAX_FILE_SIZE_MB}MB/file)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {["Design", "Developer"].includes(formCategory)
                      ? "Gambar Preview / Showcase"
                      : "File Foto Jepretan Asli"}
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    className="hidden"
                  />

                  {previewUrl ? (
                    <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                      <Image src={previewUrl} alt="Preview foto" fill sizes="(max-width: 640px) 100vw, 576px" className="object-cover" />
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold shadow-sm hover:bg-slate-100"
                        >
                          Ganti Gambar
                        </button>
                      </div>
                    </div>
                  ) : formSrc === "mockup" ? (
                    <div className="rounded-xl border border-slate-700 bg-[#0d121c] p-5 text-center space-y-2.5 text-white">
                      <p className="text-xs font-semibold text-blue-300">
                        Menggunakan Mockup Interaktif UI/UX Bawaan
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Anda dapat mempertahankan mockup interaktif atau mengunggah gambar kustom sebagai pengganti.
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100"
                      >
                        Upload Gambar Kustom
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 rounded-xl p-7 text-center cursor-pointer transition-colors space-y-2"
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
                        <Upload size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Klik untuk memilih gambar / foto yang akan diunggah
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Format didukung: JPG, PNG, WEBP (Maks 15MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Fields: Rich Layout (Design / Developer / Typhograpi & Carousel) vs Photo Layout */}
              {["Design", "Developer"].includes(formCategory) || isTypoCategory(formCategory) ? (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Title / Judul {isTypoCategory(formCategory) ? "Section" : formCategory} *
                    </label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder={
                        formCategory === "Design"
                          ? "Contoh: UI/UX Product Design"
                          : isTypoCategory(formCategory)
                          ? "Contoh: Editorial & Digital Typography"
                          : "Contoh: Full-Stack Web Engineering"
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Deskripsi *
                    </label>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Tuliskan deskripsi lengkap section atau proyek..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tagline Kategori / Deliverable Pills (pisahkan dengan koma)
                    </label>
                    <input
                      type="text"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      placeholder={
                        formCategory === "Design"
                          ? "Contoh: Mobile App Design, Web SaaS Dashboard, Interactive Wireframes, High-Fi Prototype"
                          : isTypoCategory(formCategory)
                          ? "Contoh: Editorial Font Pairing, Type Specimen, Modular Scale System, Brand Typography Guide"
                          : "Contoh: Next.js 15, TypeScript, React 19, PostgreSQL"
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                    {formTags.trim() && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {formTags
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean)
                          .map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-[11px] font-medium border border-slate-200"
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>

                  {formCategory === "Design" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Link Akses Figma (Opsional)
                      </label>
                      <input
                        type="url"
                        value={formFigmaUrl}
                        onChange={(e) => setFormFigmaUrl(e.target.value)}
                        placeholder="https://www.figma.com/design/..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Jika diisi, tombol link Figma akan tampil di atas card gambar pojok kanan pada halaman Design UI/UX.
                      </p>
                    </div>
                  )}

                  {formCategory === "Developer" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Link Akses GitHub / Repository (Opsional)
                      </label>
                      <input
                        type="url"
                        value={formGithubUrl}
                        onChange={(e) => setFormGithubUrl(e.target.value)}
                        placeholder="https://github.com/username/repository"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Jika diisi, link &quot;Explore&quot; pada halaman Developer akan langsung mengarah ke repository GitHub Anda.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {formCategory === "Typografi"
                        ? "Judul Karya Typografi *"
                        : "Judul Karya *"}
                    </label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder={
                        formCategory === "Typografi"
                          ? "Contoh: Editorial Font Pairing"
                          : "Contoh: Graduation Session"
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {formCategory === "Typografi"
                        ? "Seri / Keterangan *"
                        : "Lokasi / Subtitle *"}
                    </label>
                    <input
                      type="text"
                      value={formSubtitle}
                      onChange={(e) => setFormSubtitle(e.target.value)}
                      placeholder={
                        formCategory === "Typografi"
                          ? "Contoh: Bali, Indonesia • Vol. 01"
                          : "Contoh: Udayana, FPAR"
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Menyimpan...</span>
                  ) : (
                    <>
                      <Check size={14} />
                      <span>{editingItem ? "Perbarui Foto" : "Simpan ke Portofolio"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-sm space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
              <Trash2 size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Hapus Foto dari Portofolio?</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Tindakan ini akan menghapus foto dari daftar galeri publik. Foto yang dihapus tidak dapat dipulihkan secara otomatis.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await onDelete(deleteConfirmId)
                  setDeleteConfirmId(null)
                }}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

