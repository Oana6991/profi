import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
    }

    const { data: profile, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      return NextResponse.json({ error: 'Profil negăsit' }, { status: 404 })
    }

    return NextResponse.json(profile, { headers: { 'Cache-Control': 's-maxage=60' } })
  } catch (error) {
    console.error('Eroare GET user:', error)
    return NextResponse.json({ error: 'Eroare internă' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
    }

    const body = await request.json()
    const allowedFields = ['full_name', 'school_name', 'subject', 'grade_levels', 'county', 'logo_url', 'brand_color']
    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Eroare PATCH user:', error)
    return NextResponse.json({ error: 'Eroare internă' }, { status: 500 })
  }
}
