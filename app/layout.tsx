import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { DataProvider } from "@/lib/data-provider-db"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "WY Tracker - Workout Logger",
  description: "Local-first workout tracking app",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`} suppressHydrationWarning>
        <Suspense fallback={null}>
          <DataProvider>
            {children}
            <Toaster />
          </DataProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
