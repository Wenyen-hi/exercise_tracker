"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { Exercise, Session, Template, WorkoutType } from "./types"
import { mockExercises, mockSessions, mockTemplates } from "./mock-data"
import { computeSessionMetrics, safeLocalStorage } from "./utils"

type DataContextType = {
  exercises: Exercise[]
  sessions: Session[]
  templates: Template[]
  getSessions: (monthKey?: string) => Session[]
  getSession: (id: string) => Session | undefined
  saveSession: (session: Session) => Promise<void>
  deleteSession: (id: string) => Promise<void>
  getExercises: () => Exercise[]
  saveExercise: (exercise: Exercise) => Promise<void>
  deleteExercise: (id: string) => Promise<void>
  getTemplates: () => Template[]
  applyTemplate: (templateId: string, date: string) => Promise<Session>
  getMostRecentSessionByType: (workoutType: WorkoutType) => Session | undefined
  isOnline: boolean
  syncStatus: 'idle' | 'syncing' | 'error'
  migrateLegacyData: () => Promise<void>
}

const DataContext = createContext<DataContextType | null>(null)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [isOnline, setIsOnline] = useState(true)
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle')

  // Check if we have Supabase configuration
  const hasSupabaseConfig = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setSyncStatus('syncing')
      
      if (hasSupabaseConfig) {
        // Try to load from API
        const [exercisesRes, sessionsRes, templatesRes] = await Promise.all([
          fetch('/api/exercises'),
          fetch('/api/sessions'),
          fetch('/api/templates')
        ])

        if (exercisesRes.ok && sessionsRes.ok && templatesRes.ok) {
          const [exercisesData, sessionsData, templatesData] = await Promise.all([
            exercisesRes.json(),
            sessionsRes.json(),
            templatesRes.json()
          ])

          setExercises(exercisesData)
          setSessions(sessionsData)
          setTemplates(templatesData)
          setIsOnline(true)
          setSyncStatus('idle')
          return
        }
      }

      // Fallback to localStorage
      console.log('Using localStorage fallback')
      const storedExercises = safeLocalStorage.getItem("wy-exercises")
      const storedSessions = safeLocalStorage.getItem("wy-sessions")
      const storedTemplates = safeLocalStorage.getItem("wy-templates")

      setExercises(storedExercises ? JSON.parse(storedExercises) : mockExercises)
      setSessions(storedSessions ? JSON.parse(storedSessions) : mockSessions)
      setTemplates(storedTemplates ? JSON.parse(storedTemplates) : mockTemplates)
      setIsOnline(false)
      setSyncStatus('idle')

    } catch (error) {
      console.error('Failed to load data:', error)
      setSyncStatus('error')
      setIsOnline(false)

      // Fallback to localStorage on error
      const storedExercises = safeLocalStorage.getItem("wy-exercises")
      const storedSessions = safeLocalStorage.getItem("wy-sessions")
      const storedTemplates = safeLocalStorage.getItem("wy-templates")

      setExercises(storedExercises ? JSON.parse(storedExercises) : mockExercises)
      setSessions(storedSessions ? JSON.parse(storedSessions) : mockSessions)
      setTemplates(storedTemplates ? JSON.parse(storedTemplates) : mockTemplates)
    }
  }

  // Save to localStorage as backup when offline
  useEffect(() => {
    if (!isOnline && exercises.length > 0) {
      safeLocalStorage.setItem("wy-exercises", JSON.stringify(exercises))
    }
  }, [exercises, isOnline])

  useEffect(() => {
    if (!isOnline && sessions.length > 0) {
      safeLocalStorage.setItem("wy-sessions", JSON.stringify(sessions))
    }
  }, [sessions, isOnline])

  useEffect(() => {
    if (!isOnline && templates.length > 0) {
      safeLocalStorage.setItem("wy-templates", JSON.stringify(templates))
    }
  }, [templates, isOnline])

  const getSessions = (monthKey?: string) => {
    if (!monthKey) return sessions
    return sessions.filter((s) => s.computed?.monthKey === monthKey)
  }

  const getSession = (id: string) => {
    return sessions.find((s) => s.id === id)
  }

  const saveSession = async (session: Session) => {
    const computed = computeSessionMetrics(session)
    const updatedSession = { ...session, computed }

    try {
      if (hasSupabaseConfig && isOnline) {
        const isUpdate = sessions.some(s => s.id === session.id)
        const method = isUpdate ? 'PUT' : 'POST'
        
        const response = await fetch('/api/sessions', {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedSession)
        })

        if (!response.ok) {
          throw new Error('Failed to save session')
        }
      }

      // Update local state
      setSessions((prev) => {
        const index = prev.findIndex((s) => s.id === session.id)
        if (index >= 0) {
          const updated = [...prev]
          updated[index] = updatedSession
          return updated
        }
        return [...prev, updatedSession]
      })

      // Save to localStorage as backup
      if (!isOnline) {
        const updatedSessions = sessions.some(s => s.id === session.id)
          ? sessions.map(s => s.id === session.id ? updatedSession : s)
          : [...sessions, updatedSession]
        safeLocalStorage.setItem("wy-sessions", JSON.stringify(updatedSessions))
      }

    } catch (error) {
      console.error('Failed to save session:', error)
      setSyncStatus('error')
      
      // Fallback to localStorage
      setSessions((prev) => {
        const index = prev.findIndex((s) => s.id === session.id)
        if (index >= 0) {
          const updated = [...prev]
          updated[index] = updatedSession
          return updated
        }
        return [...prev, updatedSession]
      })
    }
  }

  const deleteSession = async (id: string) => {
    try {
      if (hasSupabaseConfig && isOnline) {
        const response = await fetch(`/api/sessions?id=${id}`, {
          method: 'DELETE'
        })

        if (!response.ok) {
          throw new Error('Failed to delete session')
        }
      }

      setSessions((prev) => prev.filter((s) => s.id !== id))

      // Update localStorage backup
      if (!isOnline) {
        const updatedSessions = sessions.filter((s) => s.id !== id)
        safeLocalStorage.setItem("wy-sessions", JSON.stringify(updatedSessions))
      }

    } catch (error) {
      console.error('Failed to delete session:', error)
      setSyncStatus('error')
      
      // Fallback to local deletion
      setSessions((prev) => prev.filter((s) => s.id !== id))
    }
  }

  const getExercises = () => exercises

  const saveExercise = async (exercise: Exercise) => {
    try {
      if (hasSupabaseConfig && isOnline) {
        const isUpdate = exercises.some(e => e.id === exercise.id)
        const method = isUpdate ? 'PUT' : 'POST'
        
        const response = await fetch('/api/exercises', {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(exercise)
        })

        if (!response.ok) {
          throw new Error('Failed to save exercise')
        }
      }

      setExercises((prev) => {
        const index = prev.findIndex((e) => e.id === exercise.id)
        if (index >= 0) {
          const updated = [...prev]
          updated[index] = exercise
          return updated
        }
        return [...prev, exercise]
      })

      // Save to localStorage as backup
      if (!isOnline) {
        const updatedExercises = exercises.some(e => e.id === exercise.id)
          ? exercises.map(e => e.id === exercise.id ? exercise : e)
          : [...exercises, exercise]
        safeLocalStorage.setItem("wy-exercises", JSON.stringify(updatedExercises))
      }

    } catch (error) {
      console.error('Failed to save exercise:', error)
      setSyncStatus('error')
      
      // Fallback to local state
      setExercises((prev) => {
        const index = prev.findIndex((e) => e.id === exercise.id)
        if (index >= 0) {
          const updated = [...prev]
          updated[index] = exercise
          return updated
        }
        return [...prev, exercise]
      })
    }
  }

  const deleteExercise = async (id: string) => {
    try {
      if (hasSupabaseConfig && isOnline) {
        const response = await fetch(`/api/exercises?id=${id}`, {
          method: 'DELETE'
        })

        if (!response.ok) {
          throw new Error('Failed to delete exercise')
        }
      }

      setExercises((prev) => prev.filter((e) => e.id !== id))

      // Update localStorage backup
      if (!isOnline) {
        const updatedExercises = exercises.filter((e) => e.id !== id)
        safeLocalStorage.setItem("wy-exercises", JSON.stringify(updatedExercises))
      }

    } catch (error) {
      console.error('Failed to delete exercise:', error)
      setSyncStatus('error')
      
      // Fallback to local deletion
      setExercises((prev) => prev.filter((e) => e.id !== id))
    }
  }

  const getTemplates = () => templates

  const getMostRecentSessionByType = (workoutType: WorkoutType): Session | undefined => {
    return sessions
      .filter(session => session.workoutType === workoutType)
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
      .at(0)
  }

  const applyTemplate = async (templateId: string, date: string): Promise<Session> => {
    const template = templates.find((t) => t.id === templateId)
    if (!template) {
      throw new Error("Template not found")
    }

    const session: Session = {
      id: `session-${Date.now()}`,
      dateISO: date,
      workoutType: template.workoutType,
      entries: template.exercises.map((exercise, index) => ({
        id: `entry-${Date.now()}-${index}`,
        exerciseId: exercise.exerciseId,
        exerciseNameSnapshot: exercise.exerciseName,
        variant: exercise.variant,
        sets: Array.from({ length: exercise.defaultSets || 3 }, (_, setIndex) => ({
          id: `set-${Date.now()}-${index}-${setIndex}`,
          setNumber: setIndex + 1,
          reps: exercise.defaultReps,
          weightKg: exercise.defaultWeight,
        })),
      })),
    }

    await saveSession(session)
    return session
  }

  const migrateLegacyData = async () => {
    if (!hasSupabaseConfig) {
      console.log('No Supabase configuration found. Skipping migration.')
      return
    }

    try {
      setSyncStatus('syncing')

      // Get data from localStorage
      const storedExercises = safeLocalStorage.getItem("wy-exercises")
      const storedSessions = safeLocalStorage.getItem("wy-sessions")
      const storedTemplates = safeLocalStorage.getItem("wy-templates")

      if (!storedExercises && !storedSessions && !storedTemplates) {
        console.log('No legacy data found to migrate.')
        setSyncStatus('idle')
        return
      }

      // Migrate exercises
      if (storedExercises) {
        const localExercises: Exercise[] = JSON.parse(storedExercises)
        for (const exercise of localExercises) {
          await fetch('/api/exercises', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(exercise)
          })
        }
      }

      // Migrate templates
      if (storedTemplates) {
        const localTemplates: Template[] = JSON.parse(storedTemplates)
        for (const template of localTemplates) {
          await fetch('/api/templates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(template)
          })
        }
      }

      // Migrate sessions
      if (storedSessions) {
        const localSessions: Session[] = JSON.parse(storedSessions)
        for (const session of localSessions) {
          await fetch('/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(session)
          })
        }
      }

      // Reload data from database
      await loadData()
      
      console.log('Migration completed successfully!')
      setSyncStatus('idle')

    } catch (error) {
      console.error('Migration failed:', error)
      setSyncStatus('error')
    }
  }

  const value: DataContextType = {
    exercises,
    sessions,
    templates,
    getSessions,
    getSession,
    saveSession,
    deleteSession,
    getExercises,
    saveExercise,
    deleteExercise,
    getTemplates,
    applyTemplate,
    getMostRecentSessionByType,
    isOnline,
    syncStatus,
    migrateLegacyData
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}