# PROFI — Platformă pentru Profesori
## Descriere proiect
Aplicație web SaaS care ajută profesorii români să genereze rapid documente
educaționale (planuri de lecție, planificări anuale, activități interactive)
folosind AI. Rezolvă problema birocrației — economisește 3-5 ore/săptămână.

## Stack tehnic
- Framework: Next.js 14 cu App Router
- Styling: Tailwind CSS + shadcn/ui
- Backend: Next.js API Routes (același repo)
- Bază de date: Supabase (PostgreSQL + Auth + Storage)
- AI: Anthropic Claude API — model: claude-sonnet-4-20250514
- Plăți: Stripe (checkout hosted + webhooks)
- Export Word: pachetul npm 'docx'
- Export Excel: pachetul npm 'exceljs'
- Deploy: Vercel
- Limbă UI: Română

## Comenzi esențiale
```bash
npm run dev          # pornire server dezvoltare (port 3000)
npm run build        # build producție
npm run lint         # ESLint
npm run type-check   # TypeScript check fără emit
npx supabase start   # pornire Supabase local (Docker)
npx supabase db push # aplică migrații
```

## Structura proiectului
```
profi-app/
├── app/
│   ├── (auth)/login, register, reset-password
│   ├── (dashboard)/dashboard, plan-lectie, planificare, activitati, cont
│   ├── api/generate/, api/export/, api/stripe/
│   └── layout.tsx
├── components/wizard/, document-preview/, template-editor/, ui/
├── lib/supabase.ts, stripe.ts, ai/prompts.ts, ai/generate.ts
├── types/index.ts
└── CLAUDE.md  ← ești aici
```

## Fișiere cheie
- lib/ai/prompts.ts → TOATE prompt-urile AI, nu le dispersa în altă parte
- lib/ai/generate.ts → funcția centrală de apel Claude API
- lib/export/word.ts → generare .docx cu pachetul 'docx'
- types/index.ts → TOATE tipurile TypeScript, nu crea types locale

## Convenții de cod
- Componente: functional components cu hooks, TypeScript strict
- Fișiere: kebab-case (plan-lectie.tsx), nu camelCase
- Importuri: path aliases (@/components, @/lib, @/types)
- Server components: default în app/ — adaugă 'use client' doar când e necesar
- Error handling: try/catch în toate API routes, returnează { error: string }
- Supabase: folosește ÎNTOTDEAUNA Row Level Security (RLS)
- Variabile de mediu: NEXT_PUBLIC_ doar pentru ce merge în browser

## Variabile de mediu necesare (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

## Planuri utilizatori
- FREE: 3 planuri lecție + 1 planificare + 3 activități / lună
- PRO: nelimitat + branding (logo, culori) + template-uri custom
- Verificare limită: middleware în fiecare API route de generare
- Resetare contor: cron job Supabase Edge Function la 1 ale lunii

## Schema DB (tabele principale)
- users: extinde auth.users — profil, plan, stripe_ids, brand assets
- documents: tip, inputs (jsonb wizard), content (jsonb AI), word_url
- templates: structură jsonb, user_id null = template sistem

## Tipuri documente generate
1. lesson_plan → Word (.docx) — structură OMEN
2. yearly_plan → Excel (.xlsx) — tabel pe semestre
3. activities → Word (.docx) — activități interactive
4. ces_program → Word (.docx) — program adaptat CES

## Gotchas cunoscute
- docx: folosește ShadingType.CLEAR (nu SOLID) pentru tabele colorate
- Supabase RLS: activează pe TOATE tabelele noi create
- Stripe webhooks: verifică STRIPE_WEBHOOK_SECRET la fiecare request
- Claude API: răspunsul e ÎNTOTDEAUNA JSON — parsează data.content[0].text
- Next.js App Router: API routes sunt în app/api/*/route.ts, nu pages/api/
- shadcn/ui: adaugă componente cu 'npx shadcn@latest add [component]'
