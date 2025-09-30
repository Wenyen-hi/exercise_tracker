"use client"

import { useState, useMemo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useData } from "@/lib/data-provider-db"
import { Copy, Trash2, Save } from "lucide-react"
import { format } from "date-fns"
import type { SetEntry, WorkoutType } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

type FlattenedEntry = {
  sessionId: string
  date: string
  day: string
  workoutType: WorkoutType
  exercise: string
  variant?: string
  setNumber?: number
  reps?: number
  weightKg?: number
  rpe?: number
  distanceKm?: number
  timeMin?: number
  notes?: string
  volume: number
  week: number
  month: string
  entryId: string
  setId: string
}

export function LogTable() {
  const { sessions, saveSession, deleteSession } = useData()
  const { toast } = useToast()
  const [filter, setFilter] = useState("")
  const [workoutTypeFilter, setWorkoutTypeFilter] = useState<string>("all")
  const [editingCell, setEditingCell] = useState<{ rowId: string; field: string } | null>(null)
  const [editValues, setEditValues] = useState<Record<string, any>>({})

  // Flatten sessions into rows
  const flattenedData = useMemo(() => {
    const rows: FlattenedEntry[] = []
    for (const session of sessions) {
      for (const entry of session.entries) {
        for (const set of entry.sets) {
          const volume = (set.reps || 0) * (set.weightKg || 0)
          rows.push({
            sessionId: session.id,
            date: session.dateISO,
            day: format(new Date(session.dateISO), "EEEE"),
            workoutType: session.workoutType,
            exercise: entry.exerciseNameSnapshot,
            variant: entry.variant,
            setNumber: set.setNumber,
            reps: set.reps,
            weightKg: set.weightKg,
            rpe: set.rpe,
            distanceKm: set.distanceKm,
            timeMin: set.timeMin,
            notes: set.notes,
            volume,
            week: session.computed?.weekNumber || 0,
            month: session.computed?.monthKey || "",
            entryId: entry.id,
            setId: set.id,
          })
        }
      }
    }
    return rows.sort((a, b) => b.date.localeCompare(a.date))
  }, [sessions])

  // Apply filters
  const filteredData = useMemo(() => {
    return flattenedData.filter((row) => {
      const matchesSearch =
        filter === "" ||
        row.exercise.toLowerCase().includes(filter.toLowerCase()) ||
        row.variant?.toLowerCase().includes(filter.toLowerCase()) ||
        row.notes?.toLowerCase().includes(filter.toLowerCase())

      const matchesType = workoutTypeFilter === "all" || row.workoutType === workoutTypeFilter

      return matchesSearch && matchesType
    })
  }, [flattenedData, filter, workoutTypeFilter])

  const handleEdit = (rowId: string, field: string, value: any) => {
    setEditValues((prev) => ({ ...prev, [`${rowId}-${field}`]: value }))
  }

  const handleSave = async (row: FlattenedEntry) => {
    const session = sessions.find((s) => s.id === row.sessionId)
    if (!session) return

    const updatedSession = { ...session }
    const entry = updatedSession.entries.find((e) => e.id === row.entryId)
    if (!entry) return

    const set = entry.sets.find((s) => s.id === row.setId)
    if (!set) return

    // Apply edits
    const fields = ["reps", "weightKg", "rpe", "distanceKm", "timeMin", "notes"]
    for (const field of fields) {
      const key = `${row.setId}-${field}`
      if (editValues[key] !== undefined) {
        ;(set as any)[field] = editValues[key]
      }
    }

    await saveSession(updatedSession)
    setEditingCell(null)
    setEditValues({})
    toast({ title: "Saved", description: "Entry updated successfully" })
  }

  const handleDuplicate = async (row: FlattenedEntry) => {
    const session = sessions.find((s) => s.id === row.sessionId)
    if (!session) return

    const entry = session.entries.find((e) => e.id === row.entryId)
    if (!entry) return

    const set = entry.sets.find((s) => s.id === row.setId)
    if (!set) return

    const newSet: SetEntry = {
      ...set,
      id: crypto.randomUUID(),
      setNumber: (set.setNumber || 0) + 1,
    }

    const updatedSession = { ...session }
    const updatedEntry = updatedSession.entries.find((e) => e.id === row.entryId)
    if (updatedEntry) {
      updatedEntry.sets.push(newSet)
      await saveSession(updatedSession)
      toast({ title: "Duplicated", description: "Set duplicated successfully" })
    }
  }

  const handleDelete = async (row: FlattenedEntry) => {
    const session = sessions.find((s) => s.id === row.sessionId)
    if (!session) return

    const updatedSession = { ...session }
    const entry = updatedSession.entries.find((e) => e.id === row.entryId)
    if (!entry) return

    entry.sets = entry.sets.filter((s) => s.id !== row.setId)

    if (entry.sets.length === 0) {
      updatedSession.entries = updatedSession.entries.filter((e) => e.id !== row.entryId)
    }

    if (updatedSession.entries.length === 0) {
      await deleteSession(session.id)
    } else {
      await saveSession(updatedSession)
    }

    toast({ title: "Deleted", description: "Entry deleted successfully" })
  }

  const renderCell = (row: FlattenedEntry, field: string, value: any) => {
    const cellKey = `${row.setId}-${field}`
    const isEditing = editingCell?.rowId === row.setId && editingCell?.field === field
    const displayValue = editValues[cellKey] !== undefined ? editValues[cellKey] : value

    if (isEditing) {
      return (
        <Input
          type={field === "notes" ? "text" : "number"}
          value={displayValue || ""}
          onChange={(e) => handleEdit(row.setId, field, field === "notes" ? e.target.value : Number(e.target.value))}
          onBlur={() => setEditingCell(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSave(row)
            } else if (e.key === "Escape") {
              setEditingCell(null)
              setEditValues((prev) => {
                const updated = { ...prev }
                delete updated[cellKey]
                return updated
              })
            }
          }}
          className="h-8 w-full"
          autoFocus
        />
      )
    }

    return (
      <div
        className="cursor-pointer hover:bg-accent/50 rounded px-2 py-1"
        onClick={() => setEditingCell({ rowId: row.setId, field })}
      >
        {value !== undefined && value !== null ? value : "—"}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search exercises, variants, notes..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
        />
        <Select value={workoutTypeFilter} onValueChange={setWorkoutTypeFilter}>
          <SelectTrigger className="w-[240px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Weights A (Squat/Press/Row)">Weights A</SelectItem>
            <SelectItem value="Weights B (Hinge/Thrust/Push)">Weights B</SelectItem>
            <SelectItem value="Calisthenics Heavy">Calisthenics Heavy</SelectItem>
            <SelectItem value="Calisthenics Light">Calisthenics Light</SelectItem>
            <SelectItem value="Run Base">Run Base</SelectItem>
            <SelectItem value="Run Tempo">Run Tempo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card shadow-card">
        <div className="max-h-[600px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10">
              <TableRow>
                <TableHead className="w-[100px]">Date</TableHead>
                <TableHead className="w-[80px]">Day</TableHead>
                <TableHead className="w-[140px]">Type</TableHead>
                <TableHead className="w-[140px]">Exercise</TableHead>
                <TableHead className="w-[100px]">Variant</TableHead>
                <TableHead className="w-[60px]">Set#</TableHead>
                <TableHead className="w-[60px]">Reps</TableHead>
                <TableHead className="w-[80px]">Weight</TableHead>
                <TableHead className="w-[60px]">RPE</TableHead>
                <TableHead className="w-[80px]">Distance</TableHead>
                <TableHead className="w-[80px]">Time</TableHead>
                <TableHead className="w-[120px]">Notes</TableHead>
                <TableHead className="w-[80px]">Volume</TableHead>
                <TableHead className="w-[60px]">Week</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((row) => (
                <TableRow key={row.setId}>
                  <TableCell className="font-mono text-xs">{format(new Date(row.date), "MMM d")}</TableCell>
                  <TableCell className="text-xs">{row.day.slice(0, 3)}</TableCell>
                  <TableCell className="text-xs">{row.workoutType.split(" ")[0]}</TableCell>
                  <TableCell className="font-medium text-sm">{row.exercise}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{row.variant || "—"}</TableCell>
                  <TableCell>{row.setNumber || "—"}</TableCell>
                  <TableCell>{renderCell(row, "reps", row.reps)}</TableCell>
                  <TableCell>{renderCell(row, "weightKg", row.weightKg)}</TableCell>
                  <TableCell>{renderCell(row, "rpe", row.rpe)}</TableCell>
                  <TableCell>{renderCell(row, "distanceKm", row.distanceKm)}</TableCell>
                  <TableCell>{renderCell(row, "timeMin", row.timeMin)}</TableCell>
                  <TableCell>{renderCell(row, "notes", row.notes)}</TableCell>
                  <TableCell className="font-mono text-xs">{row.volume > 0 ? `${row.volume} kg` : "—"}</TableCell>
                  <TableCell className="font-mono text-xs">W{row.week}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSave(row)}>
                        <Save className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDuplicate(row)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => handleDelete(row)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div>
          Showing {filteredData.length} of {flattenedData.length} entries
        </div>
      </div>
    </div>
  )
}
