'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  Sparkles,
  FolderOpen,
  User,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import type { UserProfile } from '@/types'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/plan-lectie/new', icon: BookOpen, label: 'Plan de lecție' },
  { href: '/planificare/new', icon: Calendar, label: 'Planificare' },
  { href: '/activitati/new', icon: Sparkles, label: 'Activități' },
  { href: '/documente', icon: FolderOpen, label: 'Documentele mele' },
  { href: '/cont', icon: User, label: 'Cont' },
]

interface Props {
  profile: UserProfile | null
}

export default function DashboardSidebar({ profile }: Props) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-60 flex-shrink-0 bg-[#1B4332] text-white flex flex-col h-full">
      <div className="p-6 border-b border-[#2D6A4F]">
        <h1 className="text-2xl font-bold">PROFI</h1>
        <p className="text-xs text-green-300 mt-1">Platforma pentru profesori</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href.replace('/new', '')))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-[#2D6A4F] text-white'
                  : 'text-green-200 hover:bg-[#2D6A4F]/50 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-[#2D6A4F] space-y-3">
        {profile?.plan === 'pro' ? (
          <Badge className="w-full justify-center bg-purple-600 hover:bg-purple-700">
            PRO
          </Badge>
        ) : (
          <div className="space-y-2">
            <Badge variant="secondary" className="w-full justify-center text-xs">
              Plan Gratuit — {Math.max(0, 3 - (profile?.docs_this_month || 0))} generări rămase
            </Badge>
            <Link href="/pricing">
              <Button size="sm" className="w-full bg-[#52B788] hover:bg-[#40916C] text-white text-xs">
                Upgrade la Pro
              </Button>
            </Link>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-green-200 hover:bg-[#2D6A4F]/50 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Ieși din cont
        </button>
      </div>
    </aside>
  )
}
