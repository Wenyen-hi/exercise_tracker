"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useData } from "@/lib/data-provider-db"
import { useToast } from "@/hooks/use-toast"
import { Plus, Save, Trash2, Copy, GripVertical } from "lucide-react"
import type { WorkoutType, SessionEntry, SetEntry } from "@/lib/types"
import { useRouter } from "next/navigation"
import { SimpleExerciseCombobox } from "@/components/quick-entry/simple-exercise-combobox"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

type ExerciseRow = {
  id: string
  exerciseId: string
  exerciseName: string
  variant: string
  sets: SetEntry[]
}

// Sortable Exercise Row Component
function SortableExerciseRow({ 
  row, 
  rowIndex, 
  favoriteExercises, 
  otherExercises,
  updateRow,
  deleteRow,
  updateSet,
  addSet,
  duplicateSetData,
  saveExercise,
  toast
}: {
  row: ExerciseRow
  rowIndex: number
  favoriteExercises: any[]
  otherExercises: any[]
  updateRow: (rowId: string, field: keyof ExerciseRow, value: any) => void
  deleteRow: (rowId: string) => void
  updateSet: (rowId: string, setId: string, field: keyof SetEntry, value: any) => void
  addSet: (rowId: string) => void
  duplicateSetData: (rowId: string, fromSetIndex?: number) => void
  saveExercise: (exercise: any) => Promise<void>
  toast: any
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`space-y-3 border-b border-border pb-4 last:border-0 ${isDragging ? 'z-50' : ''}`}
    >
      <div className="flex items-center gap-2">
        {/* Drag Handle */}
        <div 
          {...attributes} 
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
          title="Drag to reorder"
        >
          <GripVertical className="h-4 w-4 text-gray-400" />
        </div>
        
        <div className="flex-1 grid gap-2 md:grid-cols-2">
          <SimpleExerciseCombobox
            exercises={[...favoriteExercises, ...otherExercises]}
            value={row.exerciseId}
            onChange={(value) => {
              updateRow(row.id, "exerciseId", value)
              // Also update the exercise name for display
              const selectedExercise = [...favoriteExercises, ...otherExercises].find(ex => ex.id === value)
              if (selectedExercise) {
                updateRow(row.id, "exerciseName", selectedExercise.name)
              }
            }}
            placeholder="Search or type exercise name..."
            onCreateNew={async (exerciseName) => {
              try {
                // Create new exercise
                const newExercise = {
                  id: crypto.randomUUID(),
                  name: exerciseName,
                  tags: [],
                  isFavorite: false
                }
                // Save to database/storage
                await saveExercise(newExercise)
                // Update the row to use the new exercise
                updateRow(row.id, "exerciseId", newExercise.id)
                updateRow(row.id, "exerciseName", exerciseName)
                // Show success feedback
                toast({ 
                  title: "Exercise Created", 
                  description: `"${exerciseName}" has been added to your exercises` 
                })
              } catch (error) {
                console.error("Error creating exercise:", error)
                toast({ 
                  title: "Error", 
                  description: "Failed to create new exercise", 
                  variant: "destructive" 
                })
              }
            }}
          />
          <Input
            placeholder="Variant (optional)"
            value={row.variant}
            onChange={(e) => updateRow(row.id, "variant", e.target.value)}
          />
        </div>
        
        {/* Delete Button */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive"
          onClick={() => deleteRow(row.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Sets */}
      <div className="space-y-2 pl-4">
        {row.sets.map((set, setIndex) => (
          <div key={set.id} className="grid gap-2 grid-cols-7 items-center text-sm">
            <div className="text-muted-foreground">Set {setIndex + 1}</div>
            <Input
              type="number"
              placeholder="Reps"
              value={set.reps || ""}
              onChange={(e) => updateSet(row.id, set.id, "reps", Number(e.target.value))}
              className="h-8"
            />
            <Input
              type="number"
              placeholder="Weight"
              value={set.weightKg || ""}
              onChange={(e) => updateSet(row.id, set.id, "weightKg", Number(e.target.value))}
              className="h-8"
            />
            <Input
              type="number"
              placeholder="RPE"
              value={set.rpe || ""}
              onChange={(e) => updateSet(row.id, set.id, "rpe", Number(e.target.value))}
              className="h-8"
            />
            <Input
              type="number"
              placeholder="Dist"
              value={set.distanceKm || ""}
              onChange={(e) => updateSet(row.id, set.id, "distanceKm", Number(e.target.value))}
              className="h-8"
            />
            <Input
              type="number"
              placeholder="Time"
              value={set.timeMin || ""}
              onChange={(e) => updateSet(row.id, set.id, "timeMin", Number(e.target.value))}
              className="h-8"
            />
            <Input
              placeholder="Notes"
              value={set.notes || ""}
              onChange={(e) => updateSet(row.id, set.id, "notes", e.target.value)}
              className="h-8"
            />
          </div>
        ))}
        <div className="flex gap-2 mt-2">
          <Button variant="outline" size="sm" onClick={() => addSet(row.id)}>
            <Plus className="mr-2 h-3 w-3" />
            Add Set
          </Button>
          {row.sets.length > 1 && row.sets[0] && (row.sets[0].reps || row.sets[0].weightKg || row.sets[0].rpe || row.sets[0].distanceKm || row.sets[0].timeMin) && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => duplicateSetData(row.id, 0)}
              className="text-blue-600 border-blue-200 hover:bg-blue-50"
              title="Copy Set 1 data to all other sets"
            >
              <Copy className="mr-2 h-3 w-3" />
              Duplicate Set 1 →
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export function QuickEntryForm({ initialDate }: { initialDate?: Date }) {
  const { exercises, templates, saveSession, saveExercise, applyTemplate, getMostRecentSessionByType } = useData()
  const { toast } = useToast()
  const router = useRouter()

  const [date, setDate] = useState(initialDate || new Date())
  const [workoutType, setWorkoutType] = useState<WorkoutType>("Weights A (Squat/Press/Row)")
  const [rows, setRows] = useState<ExerciseRow[]>([])
  const [isSaving, setIsSaving] = useState(false)

  // Update date when initialDate prop changes
  useEffect(() => {
    if (initialDate) {
      setDate(initialDate)
    }
  }, [initialDate])

  // Load most recent session or template when workout type changes
  useEffect(() => {
    if (rows.length > 0) return // Don't overwrite existing data

    // First, try to load from most recent session of this type (LIFO)
    const mostRecentSession = getMostRecentSessionByType(workoutType)
    
    if (mostRecentSession) {
      const newRows: ExerciseRow[] = mostRecentSession.entries.map((entry) => ({
        id: crypto.randomUUID(),
        exerciseId: entry.exerciseId,
        exerciseName: entry.exerciseNameSnapshot,
        variant: entry.variant || "",
        sets: entry.sets.map((set, i) => ({
          id: crypto.randomUUID(),
          setNumber: i + 1,
          reps: set.reps,
          weightKg: set.weightKg,
          rpe: set.rpe,
          distanceKm: set.distanceKm,
          timeMin: set.timeMin,
          notes: set.notes,
        })),
      }))
      setRows(newRows)
      toast({
        title: "Loaded from last workout",
        description: `Using exercises from ${new Date(mostRecentSession.dateISO).toLocaleDateString()}`,
      })
    } else {
      // Fallback to template if no recent session exists
      const template = templates.find((t) => t.workoutType === workoutType)
      if (template) {
        const newRows: ExerciseRow[] = template.exercises.map((ex) => ({
          id: crypto.randomUUID(),
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          variant: ex.variant || "",
          sets: Array.from({ length: ex.defaultSets || 3 }, (_, i) => ({
            id: crypto.randomUUID(),
            setNumber: i + 1,
            reps: ex.defaultReps,
            weightKg: ex.defaultWeight,
          })),
        }))
        setRows(newRows)
        toast({
          title: "Template loaded",
          description: "No recent workout found, using template",
        })
      }
    }
  }, [workoutType, templates, rows.length, getMostRecentSessionByType, toast])

  const addRow = () => {
    const newRow: ExerciseRow = {
      id: crypto.randomUUID(),
      exerciseId: "",
      exerciseName: "",
      variant: "",
      sets: [{ id: crypto.randomUUID(), setNumber: 1 }],
    }
    setRows([...rows, newRow])
  }

  const updateRow = (rowId: string, field: keyof ExerciseRow, value: any) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          if (field === "exerciseId") {
            const exercise = exercises.find((e) => e.id === value)
            return { ...row, exerciseId: value, exerciseName: exercise?.name || "" }
          }
          return { ...row, [field]: value }
        }
        return row
      }),
    )
  }

  const updateSet = (rowId: string, setId: string, field: keyof SetEntry, value: any) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          return {
            ...row,
            sets: row.sets.map((set) => (set.id === setId ? { ...set, [field]: value } : set)),
          }
        }
        return row
      }),
    )
  }

  const addSet = (rowId: string) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const newSet: SetEntry = {
            id: crypto.randomUUID(),
            setNumber: row.sets.length + 1,
          }
          return { ...row, sets: [...row.sets, newSet] }
        }
        return row
      }),
    )
  }

  const duplicateSetData = (rowId: string, fromSetIndex: number = 0) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId && row.sets.length > fromSetIndex) {
          const sourceSet = row.sets[fromSetIndex]
          const updatedSets = row.sets.map((set, index) => {
            if (index > fromSetIndex) {
              // Copy all data from source set except id and setNumber
              return {
                ...set,
                reps: sourceSet.reps,
                weightKg: sourceSet.weightKg,
                rpe: sourceSet.rpe,
                distanceKm: sourceSet.distanceKm,
                timeMin: sourceSet.timeMin,
                notes: sourceSet.notes,
              }
            }
            return set
          })
          const setsUpdated = updatedSets.length - fromSetIndex - 1
          toast({ 
            title: "Sets Duplicated", 
            description: `Copied Set ${fromSetIndex + 1} data to ${setsUpdated} other set${setsUpdated > 1 ? 's' : ''}` 
          })
          return { ...row, sets: updatedSets }
        }
        return row
      }),
    )
  }

  const deleteRow = (rowId: string) => {
    setRows((prev) => prev.filter((row) => row.id !== rowId))
  }

  // Drag and drop sensors and handlers
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id) {
      setRows((prev) => {
        const oldIndex = prev.findIndex((row) => row.id === active.id)
        const newIndex = prev.findIndex((row) => row.id === over?.id)
        return arrayMove(prev, oldIndex, newIndex)
      })
      toast({ title: "Exercise Reordered", description: "Exercise order updated" })
    }
  }

  const handleSave = async () => {
    if (rows.length === 0) {
      toast({ title: "Error", description: "Add at least one exercise", variant: "destructive" })
      return
    }

    setIsSaving(true)

    const entries: SessionEntry[] = rows
      .filter((row) => row.exerciseId)
      .map((row) => ({
        id: crypto.randomUUID(),
        exerciseId: row.exerciseId,
        exerciseNameSnapshot: row.exerciseName,
        variant: row.variant || undefined,
        sets: row.sets,
      }))

    const session = {
      id: crypto.randomUUID(),
      dateISO: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      workoutType,
      entries,
    }

    try {
      await saveSession(session)
      toast({ title: "Saved", description: "Session saved successfully" })
      router.push("/")
    } catch (error) {
      toast({ title: "Error", description: "Failed to save session", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault()
        handleSave()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [rows, date, workoutType])

  // Calculate summary
  const summary = rows.reduce(
    (acc, row) => {
      for (const set of row.sets) {
        acc.totalSets++
        if (set.reps && set.weightKg) {
          acc.volumeKg += set.reps * set.weightKg
        }
        if (set.distanceKm) {
          acc.distanceKm += set.distanceKm
        }
        if (set.timeMin) {
          acc.timeMin += set.timeMin
        }
      }
      return acc
    },
    { totalSets: 0, volumeKg: 0, distanceKm: 0, timeMin: 0 },
  )

  const favoriteExercises = exercises.filter((e) => e.isFavorite)
  const otherExercises = exercises.filter((e) => !e.isFavorite)

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Form */}
      <div className="lg:col-span-2 space-y-4">
        {/* Session Type & Date */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`}
                  onChange={(e) => setDate(new Date(e.target.value + 'T00:00:00'))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workout-type">Workout Type</Label>
                <Select value={workoutType} onValueChange={(v) => setWorkoutType(v as WorkoutType)}>
                  <SelectTrigger id="workout-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Weights A (Squat/Press/Row)">Weights A</SelectItem>
                    <SelectItem value="Weights B (Hinge/Thrust/Push)">Weights B</SelectItem>
                    <SelectItem value="Calisthenics Heavy">Calisthenics Heavy</SelectItem>
                    <SelectItem value="Calisthenics Light">Calisthenics Light</SelectItem>
                    <SelectItem value="Run Base">Run Base</SelectItem>
                    <SelectItem value="Run Tempo">Run Tempo</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Last Workout Info Banner */}
        {typeof window !== 'undefined' && rows.length > 0 && (() => {
          const mostRecentSession = getMostRecentSessionByType(workoutType)
          return mostRecentSession ? (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <span className="font-medium">
                  Loaded from your last {workoutType.replace(/\s*\([^)]*\)/, '')} workout
                </span>
                <span className="text-blue-600">
                  ({new Date(mostRecentSession.dateISO).toLocaleDateString()})
                </span>
              </div>
              <p className="mt-1 text-xs text-blue-700">
                Adjust weights and reps as needed. This saves you from re-entering exercises!
              </p>
            </div>
          ) : null
        })()}

        {/* Exercise Rows */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Exercises</CardTitle>
            <CardDescription>Add exercises and sets. Press Enter to add rows, Ctrl/Cmd+S to save.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={rows.map(row => row.id)}
                strategy={verticalListSortingStrategy}
              >
                {rows.map((row, rowIndex) => (
                  <SortableExerciseRow
                    key={row.id}
                    row={row}
                    rowIndex={rowIndex}
                    favoriteExercises={favoriteExercises}
                    otherExercises={otherExercises}
                    updateRow={updateRow}
                    deleteRow={deleteRow}
                    updateSet={updateSet}
                    addSet={addSet}
                    duplicateSetData={duplicateSetData}
                    saveExercise={saveExercise}
                    toast={toast}
                  />
                ))}
              </SortableContext>
            </DndContext>

            <Button variant="outline" onClick={addRow} className="w-full bg-transparent">
              <Plus className="mr-2 h-4 w-4" />
              Add Exercise
            </Button>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={isSaving} className="flex-1">
            <Save className="mr-2 h-4 w-4" />
            Save Session (Ctrl+S)
          </Button>
          <Button variant="outline" onClick={() => router.push("/")}>
            Cancel
          </Button>
        </div>
      </div>

      {/* Summary Panel */}
      <div className="lg:col-span-1">
        <Card className="shadow-card sticky top-6">
          <CardHeader>
            <CardTitle>Session Summary</CardTitle>
            <CardDescription>Live totals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Sets</span>
                <span className="font-semibold">{summary.totalSets}</span>
              </div>
              {summary.volumeKg > 0 && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Volume</span>
                  <span className="font-semibold">{summary.volumeKg.toFixed(0)} kg</span>
                </div>
              )}
              {summary.distanceKm > 0 && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Distance</span>
                  <span className="font-semibold">{summary.distanceKm.toFixed(2)} km</span>
                </div>
              )}
              {summary.timeMin > 0 && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Time</span>
                  <span className="font-semibold">{summary.timeMin.toFixed(1)} min</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-medium mb-2">Keyboard Shortcuts</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div>
                  <kbd className="px-1.5 py-0.5 bg-muted rounded">Ctrl/Cmd+S</kbd> Save
                </div>
                <div>
                  <kbd className="px-1.5 py-0.5 bg-muted rounded">Enter</kbd> Next field
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
