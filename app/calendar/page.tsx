"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { CalendarGrid } from "@/components/calendar/calendar-grid"

export default function CalendarPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="ml-64 flex-1">
        <TopBar showDatePicker={false} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Calendar</h1>
            <p className="mt-2 text-muted-foreground">Monthly workout overview</p>
          </div>
          <CalendarGrid />
        </main>
      </div>
    </div>
  )
}
