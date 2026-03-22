'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import type { UserProfile } from '@/types'

const judete = ['Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud', 'Botoșani', 'Brașov', 'Brăila', 'Buzău', 'Caraș-Severin', 'Călărași', 'Cluj', 'Constanța', 'Covasna', 'Dâmbovița', 'Dolj', 'Galați', 'Giurgiu', 'Gorj', 'Harghita', 'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți', 'Mureș', 'Neamț', 'Olt', 'Prahova', 'Satu Mare', 'Sălaj', 'Sibiu', 'Suceava', 'Teleorman', 'Timiș', 'Tulcea', 'Vaslui', 'Vâlcea', 'Vrancea', 'București']

const schema = z.object({
  full_name: z.string().min(2, 'Minim 2 caractere'),
  school_name: z.string().optional(),
  subject: z.string().optional(),
  county: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function ContPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [countyValue, setCountyValue] = useState('')

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    fetch('/api/user')
      .then((r) => r.json())
      .then((data) => {
        setProfile(data)
        setValue('full_name', data.full_name || '')
        setValue('school_name', data.school_name || '')
        setValue('subject', data.subject || '')
        setValue('county', data.county || '')
        setCountyValue(data.county || '')
      })
  }, [setValue])

  async function onSubmit(data: FormData) {
    setIsSaving(true)
    try {
      const res = await fetch('/api/user', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) { toast.error('Eroare la salvare'); return }
      toast.success('Profil actualizat!')
    } catch {
      toast.error('Eroare la salvare')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpgrade() {
    setIsLoading(true)
    try {
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_MONTHLY }),
      })
      const { url } = await res.json()
      if (url) window.location.href = url
    } catch {
      toast.error('Eroare la inițierea plății')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Contul meu</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Profilul meu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nume complet</Label>
              <Input {...register('full_name')} />
              {errors.full_name && <p className="text-sm text-destructive">{errors.full_name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Numele școlii</Label>
              <Input placeholder="Ex: Școala Generală Nr. 1" {...register('school_name')} />
            </div>
            <div className="space-y-2">
              <Label>Materia principală</Label>
              <Input placeholder="Ex: Matematică" {...register('subject')} />
            </div>
            <div className="space-y-2">
              <Label>Județul</Label>
              <Select onValueChange={(v) => { setCountyValue(v); setValue('county', v) }} value={countyValue}>
                <SelectTrigger>
                  <SelectValue placeholder="Selectează județul" />
                </SelectTrigger>
                <SelectContent>
                  {judete.map((j) => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="bg-[#2D6A4F] hover:bg-[#1B4332]" disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Salvează modificările
            </Button>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>Subscripție</CardTitle>
          <CardDescription>Gestionează planul tău</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Plan curent</p>
              <p className="text-sm text-gray-500">
                {profile?.plan === 'pro' ? `PRO — activ până la ${profile.subscription_end_date ? new Date(profile.subscription_end_date).toLocaleDateString('ro-RO') : '?'}` : 'Gratuit — 3 generări/lună'}
              </p>
            </div>
            <Badge className={profile?.plan === 'pro' ? 'bg-purple-600' : 'bg-gray-400'}>
              {profile?.plan === 'pro' ? 'PRO' : 'FREE'}
            </Badge>
          </div>
          {profile?.plan !== 'pro' && (
            <Button onClick={handleUpgrade} className="bg-[#2D6A4F] hover:bg-[#1B4332]" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Upgrade la Pro — 39 lei/lună
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
