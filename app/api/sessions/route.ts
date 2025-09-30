import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { Session, SessionEntry, SetEntry } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const monthKey = searchParams.get('monthKey')

    let query = supabase
      .from('sessions')
      .select(`
        *,
        session_entries (
          *,
          sets (*)
        )
      `)
      .order('date_iso', { ascending: false })

    if (monthKey) {
      query = query.eq('month_key', monthKey)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform database format to app format
    const sessions: Session[] = data.map(row => ({
      id: row.id,
      dateISO: row.date_iso,
      workoutType: row.workout_type as any,
      entries: row.session_entries.map((entry: any) => ({
        id: entry.id,
        exerciseId: entry.exercise_id,
        exerciseNameSnapshot: entry.exercise_name_snapshot,
        variant: entry.variant,
        sets: entry.sets.map((set: any) => ({
          id: set.id,
          setNumber: set.set_number,
          reps: set.reps,
          weightKg: set.weight_kg ? parseFloat(set.weight_kg) : undefined,
          rpe: set.rpe,
          distanceKm: set.distance_km ? parseFloat(set.distance_km) : undefined,
          timeMin: set.time_min,
          notes: set.notes
        }))
      })),
      computed: {
        totalVolumeKg: row.total_volume_kg,
        totalSets: row.total_sets,
        totalDistanceKm: parseFloat(row.total_distance_km) || 0,
        totalTimeMin: row.total_time_min,
        weekNumber: row.week_number,
        monthKey: row.month_key
      }
    }))

    return NextResponse.json(sessions)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session: Session = await request.json()

    // Start a transaction
    const { data: sessionData, error: sessionError } = await supabase
      .from('sessions')
      .insert({
        id: session.id,
        date_iso: session.dateISO,
        workout_type: session.workoutType,
        total_volume_kg: session.computed?.totalVolumeKg || 0,
        total_sets: session.computed?.totalSets || 0,
        total_distance_km: session.computed?.totalDistanceKm || 0,
        total_time_min: session.computed?.totalTimeMin || 0,
        week_number: session.computed?.weekNumber,
        month_key: session.computed?.monthKey
      })
      .select()
      .single()

    if (sessionError) {
      return NextResponse.json({ error: sessionError.message }, { status: 500 })
    }

    // Insert session entries and sets
    for (const entry of session.entries) {
      const { data: entryData, error: entryError } = await supabase
        .from('session_entries')
        .insert({
          id: entry.id,
          session_id: session.id,
          exercise_id: entry.exerciseId,
          exercise_name_snapshot: entry.exerciseNameSnapshot,
          variant: entry.variant
        })
        .select()
        .single()

      if (entryError) {
        return NextResponse.json({ error: entryError.message }, { status: 500 })
      }

      // Insert sets
      if (entry.sets.length > 0) {
        const setsToInsert = entry.sets.map(set => ({
          id: set.id,
          session_entry_id: entry.id,
          set_number: set.setNumber,
          reps: set.reps,
          weight_kg: set.weightKg,
          rpe: set.rpe,
          distance_km: set.distanceKm,
          time_min: set.timeMin,
          notes: set.notes
        }))

        const { error: setsError } = await supabase
          .from('sets')
          .insert(setsToInsert)

        if (setsError) {
          return NextResponse.json({ error: setsError.message }, { status: 500 })
        }
      }
    }

    return NextResponse.json(session)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session: Session = await request.json()

    // Update session
    const { error: sessionError } = await supabase
      .from('sessions')
      .update({
        date_iso: session.dateISO,
        workout_type: session.workoutType,
        total_volume_kg: session.computed?.totalVolumeKg || 0,
        total_sets: session.computed?.totalSets || 0,
        total_distance_km: session.computed?.totalDistanceKm || 0,
        total_time_min: session.computed?.totalTimeMin || 0,
        week_number: session.computed?.weekNumber,
        month_key: session.computed?.monthKey
      })
      .eq('id', session.id)

    if (sessionError) {
      return NextResponse.json({ error: sessionError.message }, { status: 500 })
    }

    // Delete existing entries and sets (cascade will handle sets)
    const { error: deleteError } = await supabase
      .from('session_entries')
      .delete()
      .eq('session_id', session.id)

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    // Re-insert entries and sets
    for (const entry of session.entries) {
      const { error: entryError } = await supabase
        .from('session_entries')
        .insert({
          id: entry.id,
          session_id: session.id,
          exercise_id: entry.exerciseId,
          exercise_name_snapshot: entry.exerciseNameSnapshot,
          variant: entry.variant
        })

      if (entryError) {
        return NextResponse.json({ error: entryError.message }, { status: 500 })
      }

      // Insert sets
      if (entry.sets.length > 0) {
        const setsToInsert = entry.sets.map(set => ({
          id: set.id,
          session_entry_id: entry.id,
          set_number: set.setNumber,
          reps: set.reps,
          weight_kg: set.weightKg,
          rpe: set.rpe,
          distance_km: set.distanceKm,
          time_min: set.timeMin,
          notes: set.notes
        }))

        const { error: setsError } = await supabase
          .from('sets')
          .insert(setsToInsert)

        if (setsError) {
          return NextResponse.json({ error: setsError.message }, { status: 500 })
        }
      }
    }

    return NextResponse.json(session)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete session' }, { status: 500 })
  }
}