import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { callClaude } from '@/lib/ai/generate'
import { ACTIVITIES_SYSTEM_PROMPT, buildActivitiesPrompt } from '@/lib/ai/prompts'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('plan, docs_this_month')
      .eq('id', user.id)
      .single()

    if (profile?.plan === 'free' && (profile?.docs_this_month || 0) >= 3) {
      return NextResponse.json({ error: 'LIMIT_REACHED', limit: 3 }, { status: 403 })
    }

    const body = await request.json()
    const prompt = buildActivitiesPrompt(body)

    const rawContent = await callClaude(prompt, ACTIVITIES_SYSTEM_PROMPT)
    const content = JSON.parse(rawContent)

    const title = `Activități — ${body.subiect} — cls. ${body.clasa}`

    const { data: doc, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id: user.id,
        type: 'activities',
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
    console.error('Eroare generare activități:', error)
    return NextResponse.json({ error: 'A apărut o eroare la generare' }, { status: 500 })
  }
}
