"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { LogTable } from "@/components/log/log-table"

export default function LogPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="ml-64 flex-1">
        <TopBar showDatePicker={false} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Log</h1>
            <p className="mt-2 text-muted-foreground">View and edit all workout entries</p>
          </div>
          <LogTable />
        </main>
      </div>
    </div>
  )
}
