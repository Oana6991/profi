export type UserPlan = 'free' | 'pro'
export type DocumentType = 'lesson_plan' | 'yearly_plan' | 'activities' | 'ces_program'

export interface UserProfile {
  id: string
  full_name: string | null
  school_name: string | null
  subject: string | null
  grade_levels: string[] | null
  county: string | null
  logo_url: string | null
  brand_color: string
  plan: UserPlan
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  subscription_end_date: string | null
  docs_this_month: number
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  user_id: string
  type: DocumentType
  title: string
  inputs: Record<string, unknown>
  content: Record<string, unknown>
  template_id: string | null
  word_url: string | null
  excel_url: string | null
  created_at: string
}

export interface WizardAnswers {
  [key: string]: string | string[]
}

export interface LessonPlanContent {
  date_identificare: {
    scoala: string
    profesor: string
    clasa: string
    materia: string
    unitatea_de_invatare: string
    subiectul_lectiei: string
    data: string
    durata: string
    tipul_lectiei: string
  }
  competente_specifice: string[]
  obiective_operationale: Array<{ cod: string; text: string }>
  resurse: {
    materiale: string[]
    procedurale: string[]
    temporale: string
  }
  evaluare: {
    tip: string
    instrument: string
  }
  desfasurarea_lectiei: Array<{
    etapa: string
    durata_minute: number
    activitate_profesor: string
    activitate_elevi: string
    metode: string[]
    materiale: string[]
  }>
}

export interface YearlyPlanContent {
  header: {
    scoala: string
    profesor: string
    materia: string
    clasa: string
    an_scolar: string
    nr_ore_sapt: number
    manual: string
  }
  unitati_invatare: Array<{
    nr: number
    unitatea: string
    competente_specifice: string[]
    continuturi: string[]
    nr_ore: number
    saptamani: string
    semestru: 1 | 2
    observatii: string
  }>
}

export interface ActivityContent {
  activitati: Array<{
    titlu: string
    tip: string
    durata_minute: number
    obiectiv_pedagogic: string
    descriere_scurta: string
    pasi: Array<{
      pas: number
      timp_minute: number
      descriere: string
      rol_profesor: string
      rol_elevi: string
    }>
    materiale_necesare: string[]
    diferentiere: {
      elevi_avansati: string
      elevi_ces: string
    }
    evaluare: string
  }>
}
