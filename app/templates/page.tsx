"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { TemplatesGallery } from "@/components/templates/templates-gallery"

export default function TemplatesPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="ml-64 flex-1">
        <TopBar showDatePicker={false} showSearch={false} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Templates</h1>
            <p className="mt-2 text-muted-foreground">Workout templates for quick session creation</p>
          </div>
          <TemplatesGallery />
        </main>
      </div>
    </div>
  )
}
