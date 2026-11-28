import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { Analytics } from "@vercel/analytics/next"
import { PageTransitionProvider } from "@/components/page-transition"
import { CustomCursor } from "@/components/custom-cursor"
import { AnalyticsTracker } from "@/components/analytics-tracker"
import "./globals.css"

const hostGrotesk = localFont({
  src: [
    {
      path: "../public/fonts/HostGrotesk.woff2",
      weight: "300 800",
      style: "normal",
    },
    {
      path: "../public/fonts/HostGrotesk-ext.woff2",
      weight: "300 800",
      style: "normal",
    },
  ],
  variable: "--font-host-grotesk",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Portfolio – Creative Work & Photography",
  description:
    "A curated portfolio showcasing photography, design, and creative work by a passionate visual creator.",
  generator: "next.js",
  icons: {
    icon: [
      {
        url: "/logo-icon.png",
        type: "image/png",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
      {
        url: "/favicon.ico",
      },
    ],
    shortcut: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${hostGrotesk.variable} font-sans`} suppressHydrationWarning>
      <body className="custom-cursor font-sans antialiased selection:bg-neutral-900 selection:text-white" suppressHydrationWarning>
        <PageTransitionProvider>
          {children}
        </PageTransitionProvider>
        <CustomCursor />
        <AnalyticsTracker />
        <Analytics />
      </body>
    </html>
  )
}
