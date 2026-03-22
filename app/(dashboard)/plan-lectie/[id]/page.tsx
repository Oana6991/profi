import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Download, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { Button } from '@/components/ui/button'
import type { LessonPlanContent } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function LessonPlanPreviewPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: doc } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!doc) redirect('/dashboard')

  const content = doc.content as LessonPlanContent

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <div className="flex gap-3">
          <Link href="/plan-lectie/new">
            <Button variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Generează Din Nou
            </Button>
          </Link>
          {doc.word_url ? (
            <a href={doc.word_url}>
              <Button className="bg-[#2D6A4F] hover:bg-[#1B4332]">
                <Download className="mr-2 h-4 w-4" />
                Descarcă Word
              </Button>
            </a>
          ) : (
            <a href={`/api/export/word?docId=${id}`}>
              <Button className="bg-[#2D6A4F] hover:bg-[#1B4332]">
                <Download className="mr-2 h-4 w-4" />
                Descarcă Word
              </Button>
            </a>
          )}
        </div>
      </div>

      <div className="bg-white border rounded-lg p-8 space-y-6">
        <h2 className="text-2xl font-bold text-center">PLAN DE LECȚIE</h2>

        {content?.date_identificare && (
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <tbody>
              {Object.entries(content.date_identificare).map(([key, value]) => (
                <tr key={key}>
                  <td className="border border-gray-300 px-3 py-2 bg-green-50 font-medium w-1/3">
                    {key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">{String(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {content?.competente_specifice && (
          <div>
            <h3 className="text-lg font-semibold mb-2">Competențe specifice</h3>
            <ol className="list-decimal list-inside space-y-1">
              {content.competente_specifice.map((c, i) => (
                <li key={i} className="text-sm">{c}</li>
              ))}
            </ol>
          </div>
        )}

        {content?.obiective_operationale && (
          <div>
            <h3 className="text-lg font-semibold mb-2">Obiective operaționale</h3>
            <table className="w-full border-collapse border border-gray-300 text-sm">
              <tbody>
                {content.obiective_operationale.map((o) => (
                  <tr key={o.cod}>
                    <td className="border border-gray-300 px-3 py-2 font-medium w-16 bg-gray-50">{o.cod}</td>
                    <td className="border border-gray-300 px-3 py-2">{o.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {content?.desfasurarea_lectiei && (
          <div>
            <h3 className="text-lg font-semibold mb-2">Desfășurarea lecției</h3>
            <table className="w-full border-collapse border border-gray-300 text-sm">
              <thead>
                <tr className="bg-[#2D6A4F] text-white">
                  <th className="border border-gray-300 px-3 py-2 text-left">Etapa</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Durata</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Activitate profesor</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Activitate elevi</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Metode/Materiale</th>
                </tr>
              </thead>
              <tbody>
                {content.desfasurarea_lectiei.map((etapa, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-300 px-3 py-2 font-medium">{etapa.etapa}</td>
                    <td className="border border-gray-300 px-3 py-2">{etapa.durata_minute} min</td>
                    <td className="border border-gray-300 px-3 py-2">{etapa.activitate_profesor}</td>
                    <td className="border border-gray-300 px-3 py-2">{etapa.activitate_elevi}</td>
                    <td className="border border-gray-300 px-3 py-2">
                      {[...etapa.metode, ...etapa.materiale].join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
