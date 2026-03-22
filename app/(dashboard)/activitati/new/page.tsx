'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'

const tipuriActivitate = [
  { id: 'joc_rol', label: 'Joc de rol', emoji: '🎭' },
  { id: 'dezbatere', label: 'Dezbatere', emoji: '💬' },
  { id: 'quiz', label: 'Quiz', emoji: '❓' },
  { id: 'experiment', label: 'Experiment', emoji: '🔬' },
  { id: 'proiect_creativ', label: 'Proiect creativ', emoji: '🎨' },
  { id: 'puzzle', label: 'Puzzle/Joc', emoji: '🧩' },
  { id: 'prezentare', label: 'Prezentare elevi', emoji: '📊' },
  { id: 'lucru_echipa', label: 'Lucru în echipă', emoji: '🤝' },
]

const materiale = ['Tablă', 'Fișe tipărite', 'Telefoane/tablete', 'Proiector', 'Markere colorate', 'Cuburi/obiecte', 'Nimic special']
const clase = ['Pregătitoare', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const materii = ['Matematică', 'Română', 'Fizică', 'Chimie', 'Biologie', 'Istorie', 'Geografie', 'Engleză', 'Franceză', 'Sport', 'Muzică', 'Arte', 'Tehnologie', 'Informatică', 'Religie']

export default function NewActivitatePage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedTipuri, setSelectedTipuri] = useState<string[]>([])
  const [selectedMateriale, setSelectedMateriale] = useState<string[]>([])
  const [formData, setFormData] = useState({
    subiect: '',
    clasa: '',
    materia: '',
    nr_elevi: '',
    timp_disponibil: 20,
  })

  function toggleTip(id: string) {
    if (selectedTipuri.includes(id)) {
      setSelectedTipuri(selectedTipuri.filter((t) => t !== id))
    } else if (selectedTipuri.length < 2) {
      setSelectedTipuri([...selectedTipuri, id])
    } else {
      toast.error('Poți selecta maxim 2 tipuri de activitate')
    }
  }

  function toggleMaterial(m: string) {
    setSelectedMateriale(prev =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    )
  }

  async function onSubmit() {
    if (!formData.subiect || !formData.clasa || !formData.materia) {
      toast.error('Completează toate câmpurile obligatorii')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/generate/activitati', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tipuri_activitate: selectedTipuri.map((t) => tipuriActivitate.find((x) => x.id === t)?.label || t),
          materiale: selectedMateriale,
        }),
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

      router.push(`/activitati/${json.documentId}`)
    } catch {
      toast.error('A apărut o eroare. Încearcă din nou.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Activități Interactive Noi</h1>
        <p className="text-gray-500">Pasul {step} din 2</p>
        <Progress value={(step / 2) * 100} className="mt-3 h-2" />
      </div>

      {step === 1 && (
        <Card>
          <CardHeader><CardTitle>Despre activitate</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Subiect / Temă *</Label>
              <Input
                placeholder="Ex: Revoluția Franceză"
                value={formData.subiect}
                onChange={(e) => setFormData({ ...formData, subiect: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Clasa</Label>
                <Select onValueChange={(v) => setFormData({ ...formData, clasa: v })}>
                  <SelectTrigger><SelectValue placeholder="Selectează" /></SelectTrigger>
                  <SelectContent>
                    {clase.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Materia</Label>
                <Input
                  placeholder="Ex: Istorie"
                  list="materii-act"
                  value={formData.materia}
                  onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                />
                <datalist id="materii-act">
                  {materii.map((m) => <option key={m} value={m} />)}
                </datalist>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tipul activității (max. 2)</Label>
              <div className="grid grid-cols-2 gap-2">
                {tipuriActivitate.map((tip) => (
                  <button
                    key={tip.id}
                    type="button"
                    onClick={() => toggleTip(tip.id)}
                    className={`p-3 rounded-lg border text-sm text-left transition-colors ${
                      selectedTipuri.includes(tip.id)
                        ? 'border-[#2D6A4F] bg-green-50 text-[#2D6A4F]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="mr-2">{tip.emoji}</span>
                    {tip.label}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader><CardTitle>Detalii practice</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nr. elevi</Label>
              <Select onValueChange={(v) => setFormData({ ...formData, nr_elevi: v })}>
                <SelectTrigger><SelectValue placeholder="Selectează" /></SelectTrigger>
                <SelectContent>
                  {['<15', '15-20', '20-25', '25-30', '>30'].map((n) => (
                    <SelectItem key={n} value={n}>{n} elevi</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Timp disponibil</Label>
              <Select onValueChange={(v) => setFormData({ ...formData, timp_disponibil: parseInt(v) })} defaultValue="20">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[10, 15, 20, 30, 45].map((t) => (
                    <SelectItem key={t} value={String(t)}>{t} minute</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Materiale disponibile</Label>
              <div className="space-y-2">
                {materiale.map((m) => (
                  <label key={m} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedMateriale.includes(m)}
                      onChange={() => toggleMaterial(m)}
                    />
                    <span className="text-sm">{m}</span>
                  </label>
                ))}
              </div>
            </div>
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
          <Button type="button" className="flex-1 bg-[#2D6A4F] hover:bg-[#1B4332]" onClick={onSubmit} disabled={isLoading}>
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Se generează...</> : 'Generează Activitățile →'}
          </Button>
        )}
      </div>
    </div>
  )
}
