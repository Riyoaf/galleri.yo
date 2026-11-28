import { LenisProvider } from "@/components/lenis-provider"
import { PageTransition } from "@/components/page-transition"
import { ProfileDetailSection } from "@/components/profile/profile-detail-section"

export const metadata = {
  title: "Riyo Andika Febriyan – Profile & Tools",
  description:
    "Profil pribadi Riyo Andika Febriyan, lulusan Teknologi Informasi Universitas Udayana. UI/UX Designer, Photographer, dan Developer serta tools yang dikuasai.",
}

export default function ProfilePage() {
  return (
    <LenisProvider>
      <main className="custom-cursor bg-[#f7f6f2] min-h-screen">
        <PageTransition>
          <ProfileDetailSection />
        </PageTransition>
      </main>
    </LenisProvider>
  )
}
