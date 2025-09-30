import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { Template } from '@/lib/types'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('templates')
      .select(`
        *,
        template_entries (*)
      `)
      .order('name')

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform database format to app format
    const templates: Template[] = data.map(row => ({
      id: row.id,
      name: row.name,
      workoutType: row.workout_type as any,
      exercises: row.template_entries.map((entry: any) => ({
        exerciseId: entry.exercise_id,
        exerciseName: entry.exercise_name_snapshot,
        variant: entry.variant,
        defaultSets: entry.target_sets,
        defaultReps: entry.target_reps,
        defaultWeight: entry.target_weight_kg ? parseFloat(entry.target_weight_kg) : undefined
      }))
    }))

    return NextResponse.json(templates)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const template: Template = await request.json()

    // Insert template
    const { data: templateData, error: templateError } = await supabase
      .from('templates')
      .insert({
        id: template.id,
        name: template.name,
        workout_type: template.workoutType
      })
      .select()
      .single()

    if (templateError) {
      return NextResponse.json({ error: templateError.message }, { status: 500 })
    }

    // Insert template entries
    if (template.exercises.length > 0) {
      const entriesToInsert = template.exercises.map(exercise => ({
        template_id: template.id,
        exercise_id: exercise.exerciseId,
        exercise_name_snapshot: exercise.exerciseName,
        variant: exercise.variant,
        target_sets: exercise.defaultSets,
        target_reps: exercise.defaultReps,
        target_weight_kg: exercise.defaultWeight
      }))

      const { error: entriesError } = await supabase
        .from('template_entries')
        .insert(entriesToInsert)

      if (entriesError) {
        return NextResponse.json({ error: entriesError.message }, { status: 500 })
      }
    }

    return NextResponse.json(template)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const template: Template = await request.json()

    // Update template
    const { error: templateError } = await supabase
      .from('templates')
      .update({
        name: template.name,
        workout_type: template.workoutType
      })
      .eq('id', template.id)

    if (templateError) {
      return NextResponse.json({ error: templateError.message }, { status: 500 })
    }

    // Delete existing entries
    const { error: deleteError } = await supabase
      .from('template_entries')
      .delete()
      .eq('template_id', template.id)

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    // Re-insert entries
    if (template.exercises.length > 0) {
      const entriesToInsert = template.exercises.map(exercise => ({
        template_id: template.id,
        exercise_id: exercise.exerciseId,
        exercise_name_snapshot: exercise.exerciseName,
        variant: exercise.variant,
        target_sets: exercise.defaultSets,
        target_reps: exercise.defaultReps,
        target_weight_kg: exercise.defaultWeight
      }))

      const { error: entriesError } = await supabase
        .from('template_entries')
        .insert(entriesToInsert)

      if (entriesError) {
        return NextResponse.json({ error: entriesError.message }, { status: 500 })
      }
    }

    return NextResponse.json(template)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update template' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Template ID is required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('templates')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete template' }, { status: 500 })
  }
}