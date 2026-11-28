import { fetchSiteDataFromNeon, getLocalSiteData, getNeonSql } from "@/lib/db"
import { LenisProvider } from "@/components/lenis-provider"
import { PortfolioSplitSection } from "@/components/sections/portfolio-split-section"
import { PageTransition } from "@/components/page-transition"

export const dynamic = "force-dynamic"
export const revalidate = 0

export const metadata = {
  title: "Portofolio Developer & Engineering – galleri.yo",
  description: "Koleksi rekayasa aplikasi mobile (iOS/Android), web interaktif performa tinggi, dan sistem desain modular oleh galleri.yo.",
}

export default async function PortfolioDeveloperPage() {
  let initialData = await getLocalSiteData()

  if (!initialData && getNeonSql()) {
    try {
      initialData = await fetchSiteDataFromNeon()
    } catch {
      // Graceful fallback
    }
  }

  return (
    <LenisProvider>
      <main className="custom-cursor bg-[#f7f6f2] min-h-screen">
        <PageTransition>
          <PortfolioSplitSection initialData={initialData} initialCategory="Developer" />
        </PageTransition>
      </main>
    </LenisProvider>
  )
}

