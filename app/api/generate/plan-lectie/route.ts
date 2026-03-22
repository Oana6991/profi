import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { callClaude } from '@/lib/ai/generate'
import { LESSON_PLAN_SYSTEM_PROMPT, buildLessonPlanPrompt } from '@/lib/ai/prompts'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('plan, docs_this_month, full_name, school_name')
      .eq('id', user.id)
      .single()

    if (profile?.plan === 'free' && (profile?.docs_this_month || 0) >= 3) {
      return NextResponse.json({ error: 'LIMIT_REACHED', limit: 3 }, { status: 403 })
    }

    const body = await request.json()
    const prompt = buildLessonPlanPrompt({
      ...body,
      profesor: profile?.full_name || undefined,
      scoala: profile?.school_name || undefined,
    })

    const rawContent = await callClaude(prompt, LESSON_PLAN_SYSTEM_PROMPT)
    const content = JSON.parse(rawContent)

    const title = `Plan lecție — ${body.subiectul_lectiei} — cls. ${body.clasa}`

    const { data: doc, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id: user.id,
        type: 'lesson_plan',
        title,
        inputs: body,
        content,
      })
      .select()
      .single()

    if (docError) {
      return NextResponse.json({ error: 'Eroare la salvarea documentului' }, { status: 500 })
    }

    await supabase
      .from('users')
      .update({ docs_this_month: (profile?.docs_this_month || 0) + 1 })
      .eq('id', user.id)

    return NextResponse.json({ documentId: doc.id, content })
  } catch (error) {
    console.error('Eroare generare plan lecție:', error)
    return NextResponse.json({ error: 'A apărut o eroare la generare' }, { status: 500 })
  }
}
