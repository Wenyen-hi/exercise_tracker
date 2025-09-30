"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useData } from "@/lib/data-provider-db"
import { useToast } from "@/hooks/use-toast"
import { Plus, Trash2, Star, Edit2, Check, X } from "lucide-react"
import type { Exercise } from "@/lib/types"

export function ExercisesManager() {
  const { exercises, saveExercise, deleteExercise } = useData()
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [newExercise, setNewExercise] = useState({ name: "", tags: "" })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingExercise, setEditingExercise] = useState({ name: "", tags: "" })

  const filteredExercises = exercises.filter((ex) => ex.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const handleAddExercise = async () => {
    if (!newExercise.name.trim()) {
      toast({ title: "Error", description: "Exercise name is required", variant: "destructive" })
      return
    }

    const exercise: Exercise = {
      id: crypto.randomUUID(),
      name: newExercise.name.trim(),
      tags: newExercise.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      isFavorite: false,
    }

    await saveExercise(exercise)
    setNewExercise({ name: "", tags: "" })
    toast({ title: "Added", description: "Exercise added successfully" })
  }

  const handleToggleFavorite = async (exercise: Exercise) => {
    await saveExercise({ ...exercise, isFavorite: !exercise.isFavorite })
    toast({
      title: exercise.isFavorite ? "Removed from favorites" : "Added to favorites",
      description: exercise.name,
    })
  }

  const handleDelete = async (id: string) => {
    await deleteExercise(id)
    toast({ title: "Deleted", description: "Exercise deleted successfully" })
  }

  const handleStartEdit = (exercise: Exercise) => {
    setEditingId(exercise.id)
    setEditingExercise({
      name: exercise.name,
      tags: exercise.tags?.join(", ") || ""
    })
  }

  const handleSaveEdit = async () => {
    if (!editingExercise.name.trim()) {
      toast({ title: "Error", description: "Exercise name is required", variant: "destructive" })
      return
    }

    const originalExercise = exercises.find(ex => ex.id === editingId)
    if (!originalExercise) return

    const updatedExercise: Exercise = {
      ...originalExercise,
      name: editingExercise.name.trim(),
      tags: editingExercise.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    }

    await saveExercise(updatedExercise)
    setEditingId(null)
    setEditingExercise({ name: "", tags: "" })
    toast({ title: "Updated", description: "Exercise updated successfully" })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingExercise({ name: "", tags: "" })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Search exercises..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-card">
        <div className="max-h-[500px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10">
              <TableRow>
                <TableHead className="w-[40px]"></TableHead>
                <TableHead>Exercise Name</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExercises.map((exercise) => (
                <TableRow key={exercise.id}>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleToggleFavorite(exercise)}
                      disabled={editingId === exercise.id}
                    >
                      <Star className={`h-4 w-4 ${exercise.isFavorite ? "fill-primary text-primary" : ""}`} />
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium">
                    {editingId === exercise.id ? (
                      <Input
                        value={editingExercise.name}
                        onChange={(e) => setEditingExercise({ ...editingExercise, name: e.target.value })}
                        className="h-8"
                        autoFocus
                      />
                    ) : (
                      exercise.name
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === exercise.id ? (
                      <Input
                        value={editingExercise.tags}
                        onChange={(e) => setEditingExercise({ ...editingExercise, tags: e.target.value })}
                        placeholder="Tags (comma-separated)"
                        className="h-8"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {exercise.tags?.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {editingId === exercise.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-green-600"
                            onClick={handleSaveEdit}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-500"
                            onClick={handleCancelEdit}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-600"
                            onClick={() => handleStartEdit(exercise)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleDelete(exercise.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
        <h3 className="text-sm font-medium mb-3">Add New Exercise</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Exercise name"
            value={newExercise.name}
            onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
          />
          <Input
            placeholder="Tags (comma-separated)"
            value={newExercise.tags}
            onChange={(e) => setNewExercise({ ...newExercise, tags: e.target.value })}
          />
          <Button onClick={handleAddExercise}>
            <Plus className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  )
}
