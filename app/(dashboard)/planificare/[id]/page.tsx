import { redirect } from 'next/navigation'
import { Download } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { YearlyPlanContent } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function YearlyPlanPreviewPage({ params }: Props) {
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

  const content = doc.content as YearlyPlanContent

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <a href={`/api/export/excel?docId=${id}`}>
          <Button className="bg-[#2D6A4F] hover:bg-[#1B4332]">
            <Download className="mr-2 h-4 w-4" />
            Descarcă Excel
          </Button>
        </a>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <div className="bg-[#2D6A4F] text-white p-4 rounded-lg mb-4">
          <h2 className="text-xl font-bold text-center">PLANIFICARE ANUALĂ</h2>
          <p className="text-center text-sm mt-1">
            {content?.header?.profesor} | {content?.header?.materia} | Cls. {content?.header?.clasa} | {content?.header?.an_scolar}
          </p>
        </div>

        {content?.unitati_invatare && (
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-3 py-2 text-left">Nr.</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Unitatea</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Competențe</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Conținuturi</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Nr. ore</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Săptămâni</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Sem.</th>
              </tr>
            </thead>
            <tbody>
              {content.unitati_invatare.map((unit, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-300 px-3 py-2">{unit.nr}</td>
                  <td className="border border-gray-300 px-3 py-2 font-medium">{unit.unitatea}</td>
                  <td className="border border-gray-300 px-3 py-2 text-xs">{unit.competente_specifice.join(', ')}</td>
                  <td className="border border-gray-300 px-3 py-2 text-xs">{unit.continuturi.join(', ')}</td>
                  <td className="border border-gray-300 px-3 py-2 text-center">{unit.nr_ore}</td>
                  <td className="border border-gray-300 px-3 py-2">{unit.saptamani}</td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    <Badge variant="outline">S{unit.semestru}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
