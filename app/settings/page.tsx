"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { ExercisesManager } from "@/components/settings/exercises-manager"
import { DataExport } from "@/components/settings/data-export"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="ml-64 flex-1">
        <TopBar showDatePicker={false} showSearch={false} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="mt-2 text-muted-foreground">Manage exercises, workout types, and preferences</p>
          </div>

          <Tabs defaultValue="exercises" className="w-full">
            <TabsList>
              <TabsTrigger value="exercises">Exercises</TabsTrigger>
              <TabsTrigger value="data">Data</TabsTrigger>
            </TabsList>

            <TabsContent value="exercises" className="mt-6">
              <ExercisesManager />
            </TabsContent>

            <TabsContent value="data" className="mt-6">
              <DataExport />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
