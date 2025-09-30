import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Session } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Safe localStorage helpers (SSR-safe)
export const safeLocalStorage = {
  getItem: (key: string): string | null => {
    if (typeof window === 'undefined') return null
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key: string, value: string): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(key, value)
    } catch {
      // Silently fail if localStorage is not available
    }
  },
  removeItem: (key: string): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem(key)
    } catch {
      // Silently fail if localStorage is not available
    }
  }
}

export function computeSessionMetrics(session: Session) {
  let totalVolumeKg = 0
  let totalSets = 0
  let totalDistanceKm = 0
  let totalTimeMin = 0

  for (const entry of session.entries) {
    for (const set of entry.sets) {
      totalSets++
      if (set.reps && set.weightKg) {
        totalVolumeKg += set.reps * set.weightKg
      }
      if (set.distanceKm) {
        totalDistanceKm += set.distanceKm
      }
      if (set.timeMin) {
        totalTimeMin += set.timeMin
      }
    }
  }

  const date = new Date(session.dateISO)
  const weekNumber = getISOWeek(date)
  const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

  return {
    totalVolumeKg,
    totalSets,
    totalDistanceKm,
    totalTimeMin,
    weekNumber,
    monthKey,
  }
}

export function getISOWeek(date: Date): number {
  const target = new Date(date.valueOf())
  const dayNr = (date.getDay() + 6) % 7
  target.setDate(target.getDate() - dayNr + 3)
  const firstThursday = target.valueOf()
  target.setMonth(0, 1)
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7))
  }
  return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000)
}

export function formatVolume(kg: number): string {
  return `${kg.toFixed(1)} kg`
}

export function formatDistance(km: number): string {
  return `${km.toFixed(2)} km`
}

export function formatTime(min: number): string {
  const hours = Math.floor(min / 60)
  const minutes = Math.floor(min % 60)
  const seconds = Math.round((min % 1) * 60)

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
  }
  if (minutes > 0) {
    return `${minutes}:${String(seconds).padStart(2, "0")}`
  }
  return `0:${String(seconds).padStart(2, "0")}`
}

export function formatPace(km: number, min: number): string {
  if (km === 0) return "0:00/km"
  const paceMin = min / km
  const paceMinutes = Math.floor(paceMin)
  const paceSeconds = Math.round((paceMin % 1) * 60)
  return `${paceMinutes}:${String(paceSeconds).padStart(2, "0")}/km`
}
