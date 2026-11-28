"use client"

import { HeroSection } from "@/components/sections/hero-section"
import { PageTransition } from "@/components/page-transition"

export default function Home() {
  return (
    <main className="custom-cursor bg-background overflow-hidden h-screen relative">
      {/* Unified Intro Animation & Halden-Style Homepage */}
      <PageTransition>
        <HeroSection />
      </PageTransition>
    </main>
  )
}

