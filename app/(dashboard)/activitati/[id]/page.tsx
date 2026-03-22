import { redirect } from 'next/navigation'
import { Download } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ActivityContent } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ActivityPreviewPage({ params }: Props) {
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

  const content = doc.content as ActivityContent

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <a href={`/api/export/word?docId=${id}`}>
          <Button className="bg-[#2D6A4F] hover:bg-[#1B4332]">
            <Download className="mr-2 h-4 w-4" />
            Descarcă Word
          </Button>
        </a>
      </div>

      <div className="space-y-6">
        {content?.activitati?.map((activitate, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{activitate.titlu}</CardTitle>
                <div className="flex gap-2">
                  <Badge>{activitate.tip}</Badge>
                  <Badge variant="outline">{activitate.durata_minute} min</Badge>
                </div>
              </div>
              <p className="text-sm text-gray-500">{activitate.obiectiv_pedagogic}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">{activitate.descriere_scurta}</p>

              <details>
                <summary className="cursor-pointer font-medium text-sm text-[#2D6A4F]">
                  Vezi pașii ({activitate.pasi?.length || 0} pași)
                </summary>
                <div className="mt-3 space-y-2">
                  {activitate.pasi?.map((pas) => (
                    <div key={pas.pas} className="bg-gray-50 rounded p-3 text-sm">
                      <div className="font-medium">Pasul {pas.pas} ({pas.timp_minute} min)</div>
                      <p className="text-gray-600 mt-1">{pas.descriere}</p>
                    </div>
                  ))}
                </div>
              </details>

              {activitate.materiale_necesare?.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-1">Materiale necesare:</p>
                  <p className="text-sm text-gray-600">{activitate.materiale_necesare.join(', ')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
