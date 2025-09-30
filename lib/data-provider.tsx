"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { Exercise, Session, Template, WorkoutType } from "./types"
import { mockExercises, mockSessions, mockTemplates } from "./mock-data"
import { computeSessionMetrics } from "./utils"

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
}

const DataContext = createContext<DataContextType | null>(null)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [templates, setTemplates] = useState<Template[]>([])

  // Load from localStorage on mount
  useEffect(() => {
    const storedExercises = localStorage.getItem("wy-exercises")
    const storedSessions = localStorage.getItem("wy-sessions")
    const storedTemplates = localStorage.getItem("wy-templates")

    setExercises(storedExercises ? JSON.parse(storedExercises) : mockExercises)
    setSessions(storedSessions ? JSON.parse(storedSessions) : mockSessions)
    setTemplates(storedTemplates ? JSON.parse(storedTemplates) : mockTemplates)
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (exercises.length > 0) {
      localStorage.setItem("wy-exercises", JSON.stringify(exercises))
    }
  }, [exercises])

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem("wy-sessions", JSON.stringify(sessions))
    }
  }, [sessions])

  useEffect(() => {
    if (templates.length > 0) {
      localStorage.setItem("wy-templates", JSON.stringify(templates))
    }
  }, [templates])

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

  const deleteSession = async (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }

  const getExercises = () => exercises

  const saveExercise = async (exercise: Exercise) => {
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

  const deleteExercise = async (id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id))
  }

  const getTemplates = () => templates

  const getMostRecentSessionByType = (workoutType: WorkoutType): Session | undefined => {
    return sessions
      .filter(session => session.workoutType === workoutType)
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
      .at(0)
  }

  const applyTemplate = async (templateId: string, date: string) => {
    const template = templates.find((t) => t.id === templateId)
    if (!template) throw new Error("Template not found")

    const newSession: Session = {
      id: crypto.randomUUID(),
      dateISO: date,
      workoutType: template.workoutType,
      entries: template.exercises.map((ex) => ({
        id: crypto.randomUUID(),
        exerciseId: ex.exerciseId,
        exerciseNameSnapshot: ex.exerciseName,
        variant: ex.variant,
        sets: Array.from({ length: ex.defaultSets || 3 }, (_, i) => ({
          id: crypto.randomUUID(),
          setNumber: i + 1,
          reps: ex.defaultReps,
          weightKg: ex.defaultWeight,
        })),
      })),
    }

    await saveSession(newSession)
    return newSession
  }

  return (
    <DataContext.Provider
      value={{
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
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error("useData must be used within DataProvider")
  }
  return context
}
