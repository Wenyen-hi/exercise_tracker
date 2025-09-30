"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type Exercise = {
  id: string
  name: string
  isFavorite?: boolean
}

interface ExerciseComboboxProps {
  exercises: Exercise[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  onCreateNew?: (exerciseName: string) => void
}

export function ExerciseCombobox({
  exercises,
  value,
  onChange,
  placeholder = "Search exercises...",
  className,
  onCreateNew,
}: ExerciseComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState("")

  // Debug logging
  React.useEffect(() => {
    console.log("ExerciseCombobox - exercises:", exercises.length, exercises.slice(0, 3))
    console.log("ExerciseCombobox - value:", value)
  }, [exercises, value])

  const selectedExercise = exercises.find((exercise) => exercise.id === value)

  // Filter exercises based on search
  const filteredExercises = exercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(searchValue.toLowerCase())
  )

  // Separate favorites and others
  const favoriteExercises = filteredExercises.filter((ex) => ex.isFavorite)
  const otherExercises = filteredExercises.filter((ex) => !ex.isFavorite)

  // Check if search matches any existing exercise exactly
  const exactMatch = exercises.find(
    (exercise) => exercise.name.toLowerCase() === searchValue.toLowerCase()
  )

  const showCreateOption = searchValue.trim() && !exactMatch && onCreateNew

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
        >
          {selectedExercise ? (
            <span className="flex items-center gap-2">
              {selectedExercise.isFavorite && (
                <span className="text-yellow-500">★</span>
              )}
              {selectedExercise.name}
            </span>
          ) : (
            placeholder
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput
            placeholder="Type to search exercises..."
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandList>
            <CommandEmpty>
              {searchValue.trim() ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-2">
                    No exercises found matching "{searchValue}"
                  </p>
                  {onCreateNew && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onCreateNew(searchValue.trim())
                        setOpen(false)
                        setSearchValue("")
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create "{searchValue.trim()}"
                    </Button>
                  )}
                </div>
              ) : (
                "No exercises found."
              )}
            </CommandEmpty>

            {/* Create new option at the top if typing something new */}
            {showCreateOption && (
              <CommandGroup heading="Create New">
                <CommandItem
                  onSelect={() => {
                    onCreateNew(searchValue.trim())
                    setOpen(false)
                    setSearchValue("")
                  }}
                  className="text-blue-600 font-medium"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create "{searchValue.trim()}"
                </CommandItem>
              </CommandGroup>
            )}

            {/* Favorite exercises */}
            {favoriteExercises.length > 0 && (
              <CommandGroup heading="⭐ Favorites">
                {favoriteExercises.map((exercise) => (
                  <CommandItem
                    key={exercise.id}
                    value={exercise.name}
                    onSelect={() => {
                      onChange(exercise.id)
                      setOpen(false)
                      setSearchValue("")
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === exercise.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <span className="text-yellow-500 mr-2">★</span>
                    {exercise.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Other exercises */}
            {otherExercises.length > 0 && (
              <CommandGroup heading={favoriteExercises.length > 0 ? "All Exercises" : "Exercises"}>
                {otherExercises.map((exercise) => (
                  <CommandItem
                    key={exercise.id}
                    value={exercise.name}
                    onSelect={() => {
                      onChange(exercise.id)
                      setOpen(false)
                      setSearchValue("")
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === exercise.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {exercise.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
