"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { QuickEntryForm } from "@/components/quick-entry/quick-entry-form"
import { useState } from "react"

export default function QuickEntryPage() {
  const [selectedDate, setSelectedDate] = useState(new Date())

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="ml-64 flex-1">
        <TopBar selectedDate={selectedDate} onDateChange={setSelectedDate} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Quick Entry</h1>
            <p className="mt-2 text-muted-foreground">Fast workout logging with keyboard shortcuts</p>
          </div>
          <QuickEntryForm initialDate={selectedDate} />
        </main>
      </div>
    </div>
  )
}
