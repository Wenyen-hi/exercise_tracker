import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { Exercise } from '@/lib/types'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('name')

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform database format to app format
    const exercises: Exercise[] = data.map(row => ({
      id: row.id,
      name: row.name,
      tags: row.tags || [],
      isFavorite: row.is_favorite
    }))

    return NextResponse.json(exercises)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch exercises' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const exercise: Exercise = await request.json()

    const { data, error } = await supabase
      .from('exercises')
      .insert({
        id: exercise.id,
        name: exercise.name,
        tags: exercise.tags || [],
        is_favorite: exercise.isFavorite || false
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const transformedExercise: Exercise = {
      id: data.id,
      name: data.name,
      tags: data.tags || [],
      isFavorite: data.is_favorite
    }

    return NextResponse.json(transformedExercise)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create exercise' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const exercise: Exercise = await request.json()

    const { data, error } = await supabase
      .from('exercises')
      .update({
        name: exercise.name,
        tags: exercise.tags || [],
        is_favorite: exercise.isFavorite || false
      })
      .eq('id', exercise.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const transformedExercise: Exercise = {
      id: data.id,
      name: data.name,
      tags: data.tags || [],
      isFavorite: data.is_favorite
    }

    return NextResponse.json(transformedExercise)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update exercise' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Exercise ID is required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('exercises')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete exercise' }, { status: 500 })
  }
}