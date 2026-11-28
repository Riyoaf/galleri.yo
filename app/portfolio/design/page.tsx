import { getInitialSiteData } from "@/lib/db"
import { LenisProvider } from "@/components/lenis-provider"
import { PortfolioSplitSection } from "@/components/sections/portfolio-split-section"
import { PageTransition } from "@/components/page-transition"

export const dynamic = "force-dynamic"
export const revalidate = 0

export const metadata = {
  title: "Portofolio Design (UI/UX & Typografi) – galleri.yo",
  description: "Koleksi kurasi desain UI/UX antarmuka digital dan tipografi editorial oleh galleri.yo.",
}

export default async function PortfolioDesignPage() {
  const initialData = await getInitialSiteData()

  return (
    <LenisProvider>
      <main className="custom-cursor bg-[#f7f6f2] min-h-screen">
        <PageTransition>
          <PortfolioSplitSection initialData={initialData} initialCategory="Design" />
        </PageTransition>
      </main>
    </LenisProvider>
  )
}

