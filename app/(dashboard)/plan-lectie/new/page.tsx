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
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'

const schema = z.object({
  clasa: z.string().min(1, 'Clasa este obligatorie'),
  materia: z.string().min(1, 'Materia este obligatorie'),
  unitatea_invatare: z.string().min(2, 'Unitatea de învățare este obligatorie'),
  subiectul_lectiei: z.string().min(3, 'Subiectul lecției este obligatoriu'),
  durata: z.string().min(1, 'Durata este obligatorie'),
  tipul_clasei: z.array(z.string()).min(1, 'Selectează cel puțin un tip de clasă'),
  elevi_ces: z.number().optional(),
  obiective_propuse: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const clase = ['Pregătitoare', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const materii = ['Matematică', 'Română', 'Fizică', 'Chimie', 'Biologie', 'Istorie', 'Geografie', 'Engleză', 'Franceză', 'Sport', 'Muzică', 'Arte', 'Tehnologie', 'Informatică', 'Religie']
const durataOptions = ['45 min', '50 min', '100 min']
const tipuriClasa = ['Clasă omogenă', 'Clasă eterogenă', 'Elevi cu CES', 'Clasă cu nivel avansat']
const loadingMessages = ['Se analizează conținutul...', 'Se generează structura...', 'Se finalizează planul...']

export default function NewLessonPlanPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState(loadingMessages[0])
  const [selectedTipuri, setSelectedTipuri] = useState<string[]>([])
  const [hasCES, setHasCES] = useState(false)
  const [materieValue, setMaterieValue] = useState('')

  const { register, handleSubmit, getValues, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { tipul_clasei: [] },
  })

  function toggleTip(tip: string) {
    const next = selectedTipuri.includes(tip)
      ? selectedTipuri.filter((t) => t !== tip)
      : [...selectedTipuri, tip]
    setSelectedTipuri(next)
    setValue('tipul_clasei', next)
    if (tip === 'Elevi cu CES') setHasCES(!hasCES)
  }

  function nextStep() {
    if (step < 3) setStep(step + 1)
  }

  async function onSubmit(data: FormData) {
    setIsLoading(true)
    let msgIndex = 0
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % loadingMessages.length
      setLoadingMsg(loadingMessages[msgIndex])
    }, 3000)

    try {
      const res = await fetch('/api/generate/plan-lectie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const json = await res.json()

      if (!res.ok) {
        if (json.error === 'LIMIT_REACHED') {
          toast.error(`Ai atins limita de ${json.limit} generări gratuite această lună.`)
        } else {
          toast.error(json.error || 'A apărut o eroare. Încearcă din nou.')
        }
        return
      }

      router.push(`/plan-lectie/${json.documentId}`)
    } catch {
      toast.error('A apărut o eroare. Încearcă din nou.')
    } finally {
      clearInterval(interval)
      setIsLoading(false)
    }
  }

  const progress = (step / 3) * 100

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Plan de Lecție Nou</h1>
        <p className="text-gray-500">Pasul {step} din 3</p>
        <Progress value={progress} className="mt-3 h-2" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {step === 1 && (
          <Card>
            <CardHeader><CardTitle>Despre lecție</CardTitle></CardHeader>
            <CardContent className="space-y-4">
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
                <Label>Materia</Label>
                <Input
                  placeholder="Ex: Matematică, Română..."
                  list="materii-list"
                  value={materieValue}
                  onChange={(e) => { setMaterieValue(e.target.value); setValue('materia', e.target.value) }}
                />
                <datalist id="materii-list">
                  {materii.map((m) => <option key={m} value={m} />)}
                </datalist>
                {errors.materia && <p className="text-sm text-destructive">{errors.materia.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Unitatea de învățare</Label>
                <Input placeholder="Ex: Fracții ordinare" {...register('unitatea_invatare')} />
                {errors.unitatea_invatare && <p className="text-sm text-destructive">{errors.unitatea_invatare.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Subiectul lecției *</Label>
                <Input placeholder="Ex: Adunarea fracțiilor cu același numitor" {...register('subiectul_lectiei')} />
                {errors.subiectul_lectiei && <p className="text-sm text-destructive">{errors.subiectul_lectiei.message}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader><CardTitle>Detalii clasă</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Durata lecției</Label>
                <Select onValueChange={(v) => { setValue('durata', v) }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selectează durata" />
                  </SelectTrigger>
                  <SelectContent>
                    {durataOptions.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errors.durata && <p className="text-sm text-destructive">{errors.durata.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Tipul clasei</Label>
                <div className="space-y-2">
                  {tipuriClasa.map((tip) => (
                    <label key={tip} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTipuri.includes(tip)}
                        onChange={() => toggleTip(tip)}
                        className="rounded"
                      />
                      <span className="text-sm">{tip}</span>
                    </label>
                  ))}
                </div>
                {hasCES && (
                  <Input
                    type="number"
                    placeholder="Câți elevi cu CES?"
                    min={1}
                    max={30}
                    onChange={(e) => setValue('elevi_ces', parseInt(e.target.value))}
                  />
                )}
                {errors.tipul_clasei && <p className="text-sm text-destructive">{errors.tipul_clasei.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Obiective propuse (opțional)</Label>
                <Textarea
                  placeholder="Ex: Elevii să rezolve corect 5 exerciții de adunare a fracțiilor"
                  {...register('obiective_propuse')}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader><CardTitle>Confirmare</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                <p><strong>Clasa:</strong> {getValues('clasa')}</p>
                <p><strong>Materia:</strong> {getValues('materia')}</p>
                <p><strong>Unitatea:</strong> {getValues('unitatea_invatare')}</p>
                <p><strong>Subiect:</strong> {getValues('subiectul_lectiei')}</p>
                <p><strong>Durata:</strong> {getValues('durata')}</p>
                <p><strong>Tipul clasei:</strong> {selectedTipuri.join(', ')}</p>
              </div>
              <p className="text-sm text-gray-500">Estimare timp: ~15 secunde</p>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <Button type="button" variant="outline" onClick={() => setStep(step - 1)} disabled={isLoading}>
              Înapoi
            </Button>
          )}
          {step < 3 ? (
            <Button type="button" className="flex-1 bg-[#2D6A4F] hover:bg-[#1B4332]" onClick={nextStep}>
              Continuă →
            </Button>
          ) : (
            <Button type="submit" className="flex-1 bg-[#2D6A4F] hover:bg-[#1B4332]" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {loadingMsg}
                </>
              ) : (
                'Generează Planul de Lecție →'
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
