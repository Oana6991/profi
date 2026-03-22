import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { generateYearlyPlanXlsx } from '@/lib/export/excel'
import type { YearlyPlanContent } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const docId = searchParams.get('docId')

    if (!docId) {
      return NextResponse.json({ error: 'docId lipsă' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
    }

    const { data: doc } = await supabase
      .from('documents')
      .select('*')
      .eq('id', docId)
      .eq('user_id', user.id)
      .single()

    if (!doc) {
      return NextResponse.json({ error: 'Document negăsit' }, { status: 404 })
    }

    const buffer = await generateYearlyPlanXlsx(doc.content as YearlyPlanContent)

    return new NextResponse(buffer as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="planificare-${docId}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Eroare export Excel:', error)
    return NextResponse.json({ error: 'Eroare la generarea fișierului' }, { status: 500 })
  }
}
