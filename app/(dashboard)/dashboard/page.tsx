import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Calendar, Sparkles, Heart, Download } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { Document } from '@/types'

const documentTypeLabel: Record<string, string> = {
  lesson_plan: 'Plan lecție',
  yearly_plan: 'Planificare',
  activities: 'Activități',
  ces_program: 'Program CES',
}

const actionCards = [
  {
    title: 'Plan de Lecție',
    description: 'Generează un plan în 60 de secunde',
    icon: BookOpen,
    href: '/plan-lectie/new',
    color: 'bg-blue-50 hover:bg-blue-100 border-blue-200',
    iconColor: 'text-blue-600',
  },
  {
    title: 'Planificare Anuală',
    description: 'Planifică tot semestrul',
    icon: Calendar,
    href: '/planificare/new',
    color: 'bg-green-50 hover:bg-green-100 border-green-200',
    iconColor: 'text-green-600',
  },
  {
    title: 'Activități Interactive',
    description: 'Idei pentru ore mai vii',
    icon: Sparkles,
    href: '/activitati/new',
    color: 'bg-purple-50 hover:bg-purple-100 border-purple-200',
    iconColor: 'text-purple-600',
  },
  {
    title: 'Program CES',
    description: 'Adaptare pentru cerințe speciale',
    icon: Heart,
    href: '/activitati/new',
    color: 'bg-rose-50 hover:bg-rose-100 border-rose-200',
    iconColor: 'text-rose-600',
  },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  const { data: recentDocs } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const today = new Date().toLocaleDateString('ro-RO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  const freeLimit = 3
  const docsThisMonth = profile?.docs_this_month || 0
  const remainingDocs = Math.max(0, freeLimit - docsThisMonth)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Bună ziua, {profile?.full_name || 'Profesor'}!
        </h1>
        <p className="text-gray-500 capitalize">{today}</p>
      </div>

      {profile?.plan === 'free' && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-amber-800">
              {remainingDocs} generări rămase luna aceasta
            </span>
            <span className="text-xs text-amber-600">{docsThisMonth} / {freeLimit}</span>
          </div>
          <Progress value={(docsThisMonth / freeLimit) * 100} className="h-2" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {actionCards.map((card) => {
          const Icon = card.icon
          return (
            <Link key={card.title} href={card.href}>
              <Card className={`cursor-pointer transition-colors border-2 ${card.color}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Icon className={`h-6 w-6 ${card.iconColor}`} />
                    <div>
                      <CardTitle className="text-base">{card.title}</CardTitle>
                      <CardDescription>{card.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Documente recente</h2>
        {recentDocs && recentDocs.length > 0 ? (
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Titlu</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Tip</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Data</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {(recentDocs as Document[]).map((doc) => (
                    <tr key={doc.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium">{doc.title}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{documentTypeLabel[doc.type] || doc.type}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(doc.created_at).toLocaleDateString('ro-RO')}
                      </td>
                      <td className="px-4 py-3">
                        {(doc.word_url || doc.excel_url) && (
                          <a
                            href={doc.word_url || doc.excel_url || '#'}
                            className="inline-flex items-center gap-1 text-sm text-[#2D6A4F] hover:underline"
                          >
                            <Download className="h-3 w-3" />
                            Descarcă
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              <p>Nu ai generat niciun document încă.</p>
              <Link href="/plan-lectie/new" className="text-[#2D6A4F] font-medium hover:underline mt-2 inline-block">
                Hai să începem! →
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
