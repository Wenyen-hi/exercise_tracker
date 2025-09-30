"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useData } from "@/lib/data-provider-db"
import { useToast } from "@/hooks/use-toast"
import { Download, Upload } from "lucide-react"

export function DataExport() {
  const { sessions, exercises } = useData()
  const { toast } = useToast()

  const handleExport = () => {
    const data = {
      sessions,
      exercises,
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `wy-tracker-export-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    toast({ title: "Exported", description: "Data exported successfully" })
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        localStorage.setItem("wy-sessions", JSON.stringify(data.sessions))
        localStorage.setItem("wy-exercises", JSON.stringify(data.exercises))
        toast({ title: "Imported", description: "Data imported successfully. Refresh to see changes." })
      } catch (error) {
        toast({ title: "Error", description: "Failed to import data", variant: "destructive" })
      }
    }
    reader.readAsText(file)
  }

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Data Export/Import</CardTitle>
        <CardDescription>Backup and restore your workout data</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={handleExport} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Data (JSON)
          </Button>
          <Button variant="outline" asChild>
            <label htmlFor="import-file" className="cursor-pointer">
              <Upload className="mr-2 h-4 w-4" />
              Import Data
              <input id="import-file" type="file" accept=".json" className="hidden" onChange={handleImport} />
            </label>
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Export your data as JSON for backup. Import to restore from a previous backup.
        </p>
      </CardContent>
    </Card>
  )
}
