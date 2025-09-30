"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type Exercise = {
  id: string
  name: string
  isFavorite?: boolean
}

interface SimpleExerciseComboboxProps {
  exercises: Exercise[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  onCreateNew?: (exerciseName: string) => void
}

export function SimpleExerciseCombobox({
  exercises,
  value,
  onChange,
  placeholder = "Type exercise name...",
  onCreateNew,
}: SimpleExerciseComboboxProps) {
  const [inputValue, setInputValue] = React.useState("")
  const [showSuggestions, setShowSuggestions] = React.useState(false)
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1)

  const selectedExercise = exercises.find((exercise) => exercise.id === value)

  // Filter exercises based on input
  const filteredExercises = React.useMemo(() => {
    if (!inputValue.trim()) return exercises.slice(0, 10) // Show first 10 if empty
    return exercises.filter((exercise) =>
      exercise.name.toLowerCase().includes(inputValue.toLowerCase())
    ).slice(0, 10)
  }, [exercises, inputValue])

  // Separate favorites and others
  const favoriteExercises = filteredExercises.filter((ex) => ex.isFavorite)
  const otherExercises = filteredExercises.filter((ex) => !ex.isFavorite)
  const allFilteredExercises = [...favoriteExercises, ...otherExercises]

  // Check if input matches existing exercise
  const exactMatch = exercises.find(
    (exercise) => exercise.name.toLowerCase() === inputValue.toLowerCase()
  )

  React.useEffect(() => {
    if (selectedExercise && !inputValue) {
      setInputValue(selectedExercise.name)
    }
  }, [selectedExercise, inputValue])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    setShowSuggestions(true)
    setHighlightedIndex(-1)
  }

  const handleSelectExercise = (exercise: Exercise) => {
    setInputValue(exercise.name)
    setShowSuggestions(false)
    onChange(exercise.id)
  }

  const handleCreateNew = () => {
    if (onCreateNew && inputValue.trim() && !exactMatch) {
      onCreateNew(inputValue.trim())
      setShowSuggestions(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(prev => 
        prev < allFilteredExercises.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(prev => prev > 0 ? prev - 1 : prev)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < allFilteredExercises.length) {
        handleSelectExercise(allFilteredExercises[highlightedIndex])
      } else if (inputValue.trim() && !exactMatch && onCreateNew) {
        handleCreateNew()
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
      setHighlightedIndex(-1)
    }
  }

  return (
    <div className="relative">
      <Input
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => {
          // Delay hiding to allow clicks on suggestions
          setTimeout(() => setShowSuggestions(false), 150)
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full"
      />
      
      {showSuggestions && (inputValue.length > 0 || allFilteredExercises.length > 0) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
          {/* Create new option */}
          {inputValue.trim() && !exactMatch && onCreateNew && (
            <button
              onClick={handleCreateNew}
              className="w-full px-3 py-2 text-left hover:bg-blue-50 text-blue-600 font-medium border-b border-gray-100"
            >
              <Plus className="inline mr-2 h-4 w-4" />
              Create "{inputValue.trim()}"
            </button>
          )}
          
          {/* Favorites */}
          {favoriteExercises.length > 0 && (
            <>
              {inputValue.trim() && !exactMatch && onCreateNew && (
                <div className="px-3 py-1 text-xs font-semibold text-gray-500 bg-gray-50">Favorites</div>
              )}
              {favoriteExercises.map((exercise, index) => (
                <button
                  key={exercise.id}
                  onClick={() => handleSelectExercise(exercise)}
                  className={`w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center ${
                    highlightedIndex === index ? 'bg-gray-100' : ''
                  }`}
                >
                  <span className="text-yellow-500 mr-2">★</span>
                  {exercise.name}
                  {value === exercise.id && <Check className="ml-auto h-4 w-4" />}
                </button>
              ))}
            </>
          )}
          
          {/* Other exercises */}
          {otherExercises.length > 0 && (
            <>
              {favoriteExercises.length > 0 && (
                <div className="px-3 py-1 text-xs font-semibold text-gray-500 bg-gray-50">All Exercises</div>
              )}
              {otherExercises.map((exercise, index) => (
                <button
                  key={exercise.id}
                  onClick={() => handleSelectExercise(exercise)}
                  className={`w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center ${
                    highlightedIndex === (favoriteExercises.length + index) ? 'bg-gray-100' : ''
                  }`}
                >
                  {exercise.name}
                  {value === exercise.id && <Check className="ml-auto h-4 w-4" />}
                </button>
              ))}
            </>
          )}
          
          {/* No results */}
          {allFilteredExercises.length === 0 && inputValue.trim() && (
            <div className="px-3 py-2 text-gray-500 text-sm">
              No exercises found matching "{inputValue}"
            </div>
          )}
        </div>
      )}
    </div>
  )
}