export type WorkoutType =
  | "Weights A (Squat/Press/Row)"
  | "Weights B (Hinge/Thrust/Push)"
  | "Calisthenics Heavy"
  | "Calisthenics Light"
  | "Run Base"
  | "Run Tempo"
  | "Other"

export type Exercise = {
  id: string
  name: string
  tags?: string[]
  isFavorite?: boolean
}

export type SetEntry = {
  id: string
  setNumber?: number
  reps?: number
  weightKg?: number
  rpe?: number
  distanceKm?: number
  timeMin?: number
  notes?: string
}

export type SessionEntry = {
  id: string
  exerciseId: string
  exerciseNameSnapshot: string
  variant?: string
  sets: SetEntry[]
}

export type Session = {
  id: string
  dateISO: string
  workoutType: WorkoutType
  entries: SessionEntry[]
  computed?: {
    totalVolumeKg: number
    totalSets: number
    totalDistanceKm: number
    totalTimeMin: number
    weekNumber: number
    monthKey: string
  }
}

export type Template = {
  id: string
  name: string
  workoutType: WorkoutType
  exercises: Array<{
    exerciseId: string
    exerciseName: string
    variant?: string
    defaultSets?: number
    defaultReps?: number
    defaultWeight?: number
  }>
}
