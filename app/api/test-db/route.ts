import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    console.log('Testing database connection...')
    
    // Test basic connection
    const { data: connectionTest, error: connectionError } = await supabase
      .from('exercises')
      .select('count(*)')
      .limit(1)

    if (connectionError) {
      console.error('Connection error:', connectionError)
      return NextResponse.json({ 
        status: 'error', 
        message: connectionError.message,
        hint: connectionError.hint,
        details: connectionError.details 
      }, { status: 500 })
    }

    // Test if tables exist by checking each one
    const tables = ['exercises', 'sessions', 'templates', 'session_entries', 'sets', 'template_entries']
    const tableStatus: Record<string, { exists: boolean; error?: string; count?: number }> = {}

    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1)
        
        if (error) {
          tableStatus[table] = { exists: false, error: error.message }
        } else {
          tableStatus[table] = { exists: true, count: data?.length || 0 }
        }
      } catch (err) {
        tableStatus[table] = { exists: false, error: (err as Error).message }
      }
    }

    return NextResponse.json({
      status: 'success',
      message: 'Database connection test completed',
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasAnonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      tableStatus
    })

  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json({ 
      status: 'error', 
      message: (error as Error).message || 'Unknown error'
    }, { status: 500 })
  }
}