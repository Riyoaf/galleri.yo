import { LenisProvider } from "@/components/lenis-provider"
import { PageTransition } from "@/components/page-transition"
import { BrandDetailSection } from "@/components/brand/brand-detail-section"

export const metadata = {
  title: "galleri.yo – Photography & Videography Studio",
  description:
    "galleri.yo berdiri sejak Februari 2026, bergerak di bidang fotografi wisuda, portrait, videografi sinematik, dan editing foto profesional.",
}

export default function BrandPage() {
  return (
    <LenisProvider>
      <main className="custom-cursor bg-[#f7f6f2] min-h-screen">
        <PageTransition>
          <BrandDetailSection />
        </PageTransition>
      </main>
    </LenisProvider>
  )
}
