import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Download } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { Card, CardContent } from '@/components/ui/card'
import type { Document } from '@/types'

const typeLabels: Record<string, { label: string; color: string }> = {
  lesson_plan: { label: 'Plan lecție', color: 'bg-blue-100 text-blue-800' },
  yearly_plan: { label: 'Planificare', color: 'bg-green-100 text-green-800' },
  activities: { label: 'Activități', color: 'bg-purple-100 text-purple-800' },
  ces_program: { label: 'Program CES', color: 'bg-rose-100 text-rose-800' },
}

export default async function DocumentelePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: documents } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const docRoutes: Record<string, string> = {
    lesson_plan: 'plan-lectie',
    yearly_plan: 'planificare',
    activities: 'activitati',
    ces_program: 'activitati',
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Documentele mele</h1>
        <p className="text-gray-500">{documents?.length || 0} documente generate</p>
      </div>

      {documents && documents.length > 0 ? (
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
                {(documents as Document[]).map((doc) => {
                  const typeInfo = typeLabels[doc.type] || { label: doc.type, color: '' }
                  const route = docRoutes[doc.type] || 'documente'
                  return (
                    <tr key={doc.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/${route}/${doc.id}`}
                          className="font-medium text-[#2D6A4F] hover:underline"
                        >
                          {doc.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${typeInfo.color}`}>
                          {typeInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(doc.created_at).toLocaleDateString('ro-RO')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {(doc.word_url || doc.excel_url) && (
                            <a
                              href={doc.word_url || doc.excel_url || '#'}
                              className="inline-flex items-center gap-1 text-sm text-[#2D6A4F] hover:underline"
                            >
                              <Download className="h-3 w-3" />
                              Descarcă
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-16 text-center text-gray-500">
            <p className="text-lg">Nu ai generat niciun document încă.</p>
            <Link href="/plan-lectie/new" className="text-[#2D6A4F] font-medium hover:underline mt-2 inline-block">
              Hai să începem! →
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
