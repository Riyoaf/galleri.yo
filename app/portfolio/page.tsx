import { fetchSiteDataFromNeon, getLocalSiteData, getNeonSql } from "@/lib/db"
import { LenisProvider } from "@/components/lenis-provider"
import { PortfolioSplitSection } from "@/components/sections/portfolio-split-section"
import { PageTransition } from "@/components/page-transition"

export const dynamic = "force-dynamic"
export const revalidate = 0

export const metadata = {
  title: "Portofolio – galleri.yo",
  description: "Koleksi kurasi karya fotografi, editorial, dan visual storytelling oleh Riyo Andika Febriyan.",
}

export default async function PortfolioPage() {
  // Fast, reliable local mirror for immediate zero-latency SSR
  let initialData = await getLocalSiteData()

  // Fallback to Neon PostgreSQL only if local mirror is empty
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
          <PortfolioSplitSection initialData={initialData} />
        </PageTransition>
      </main>
    </LenisProvider>
  )
}
