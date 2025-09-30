import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Type definitions for our database tables
export type DbExercise = {
  id: string
  name: string
  tags: string[]
  is_favorite: boolean
  created_at: string
  updated_at: string
}

export type DbSession = {
  id: string
  date_iso: string
  workout_type: string
  total_volume_kg: number
  total_sets: number
  total_distance_km: number
  total_time_min: number
  week_number: number
  month_key: string
  created_at: string
  updated_at: string
}

export type DbSessionEntry = {
  id: string
  session_id: string
  exercise_id: string
  exercise_name_snapshot: string
  variant?: string
  created_at: string
  updated_at: string
}

export type DbSet = {
  id: string
  session_entry_id: string
  set_number?: number
  reps?: number
  weight_kg?: number
  rpe?: number
  distance_km?: number
  time_min?: number
  notes?: string
  created_at: string
  updated_at: string
}

export type DbTemplate = {
  id: string
  name: string
  workout_type: string
  description?: string
  created_at: string
  updated_at: string
}

export type DbTemplateEntry = {
  id: string
  template_id: string
  exercise_id: string
  exercise_name_snapshot: string
  variant?: string
  target_sets?: number
  target_reps?: number
  target_weight_kg?: number
  target_rpe?: number
  notes?: string
  created_at: string
  updated_at: string
}