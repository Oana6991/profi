'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'

const schema = z.object({
  materia: z.string().min(1, 'Materia este obligatorie'),
  clasa: z.string().min(1, 'Clasa este obligatorie'),
  nr_ore_sapt: z.number().min(1).max(4),
  manual: z.string().min(1, 'Manualul este obligatoriu'),
})

type FormData = z.infer<typeof schema>

const clase = ['Pregătitoare', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const manuale = ['Corint', 'Aramis', 'Art', 'Sigma', 'Didactica Publishing', 'CD Press']

export default function NewYearlyPlanPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [materieValue, setMaterieValue] = useState('')

  const { register, handleSubmit, getValues, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { nr_ore_sapt: 2 },
  })

  async function onSubmit(data: FormData) {
    setIsLoading(true)
    try {
      const res = await fetch('/api/generate/planificare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const json = await res.json()

      if (!res.ok) {
        if (json.error === 'LIMIT_REACHED') {
          toast.error(`Ai atins limita de ${json.limit} planificare gratuită această lună.`)
        } else {
          toast.error(json.error || 'A apărut o eroare. Încearcă din nou.')
        }
        return
      }

      router.push(`/planificare/${json.documentId}`)
    } catch {
      toast.error('A apărut o eroare. Încearcă din nou.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Planificare Anuală Nouă</h1>
        <p className="text-gray-500">Pasul {step} din 2</p>
        <Progress value={(step / 2) * 100} className="mt-3 h-2" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {step === 1 && (
          <Card>
            <CardHeader><CardTitle>Detalii planificare</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Materia</Label>
                <Input
                  placeholder="Ex: Matematică, Română..."
                  value={materieValue}
                  onChange={(e) => { setMaterieValue(e.target.value); setValue('materia', e.target.value) }}
                />
                {errors.materia && <p className="text-sm text-destructive">{errors.materia.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Clasa</Label>
                <Select onValueChange={(v) => { setValue('clasa', v) }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selectează clasa" />
                  </SelectTrigger>
                  <SelectContent>
                    {clase.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errors.clasa && <p className="text-sm text-destructive">{errors.clasa.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Ore pe săptămână</Label>
                <Select onValueChange={(v) => setValue('nr_ore_sapt', parseInt(v))} defaultValue="2">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4].map((n) => <SelectItem key={n} value={String(n)}>{n} ore</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Manualul utilizat</Label>
                <Input
                  placeholder="Ex: Corint, Aramis..."
                  list="manuale-list"
                  {...register('manual')}
                />
                <datalist id="manuale-list">
                  {manuale.map((m) => <option key={m} value={m} />)}
                </datalist>
                {errors.manual && <p className="text-sm text-destructive">{errors.manual.message}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader><CardTitle>Confirmare</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                <p><strong>Materia:</strong> {getValues('materia')}</p>
                <p><strong>Clasa:</strong> {getValues('clasa')}</p>
                <p><strong>Ore/săptămână:</strong> {getValues('nr_ore_sapt')}</p>
                <p><strong>Manual:</strong> {getValues('manual')}</p>
              </div>
              <p className="text-sm text-gray-500">Estimare timp: ~20 secunde</p>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={isLoading}>
              Înapoi
            </Button>
          )}
          {step < 2 ? (
            <Button type="button" className="flex-1 bg-[#2D6A4F] hover:bg-[#1B4332]" onClick={() => setStep(2)}>
              Continuă →
            </Button>
          ) : (
            <Button type="submit" className="flex-1 bg-[#2D6A4F] hover:bg-[#1B4332]" disabled={isLoading}>
              {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Se generează...</> : 'Generează Planificarea →'}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
