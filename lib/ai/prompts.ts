export const LESSON_PLAN_SYSTEM_PROMPT = `Ești expert în pedagogie română. Generezi planuri de lecție conform structurii OMEN. Răspunzi EXCLUSIV cu JSON valid, fără text suplimentar, fără markdown backticks.`

export function buildLessonPlanPrompt(answers: {
  clasa: string
  materia: string
  unitatea_invatare: string
  subiectul_lectiei: string
  durata: string
  tipul_clasei: string[]
  elevi_ces?: number
  obiective_propuse?: string
  profesor?: string
  scoala?: string
}): string {
  return `Generează un plan de lecție complet în format JSON pentru:
- Clasa: ${answers.clasa}
- Materia: ${answers.materia}
- Unitatea de învățare: ${answers.unitatea_invatare}
- Subiectul lecției: ${answers.subiectul_lectiei}
- Durata: ${answers.durata}
- Tipul clasei: ${answers.tipul_clasei.join(', ')}
${answers.elevi_ces ? `- Elevi cu CES: ${answers.elevi_ces}` : ''}
${answers.obiective_propuse ? `- Obiective propuse: ${answers.obiective_propuse}` : ''}

Returnează JSON cu exact această structură:
{
  "date_identificare": {
    "scoala": "${answers.scoala || 'Școala Generală'}",
    "profesor": "${answers.profesor || 'Profesor'}",
    "clasa": "${answers.clasa}",
    "materia": "${answers.materia}",
    "unitatea_de_invatare": "${answers.unitatea_invatare}",
    "subiectul_lectiei": "${answers.subiectul_lectiei}",
    "data": "${new Date().toLocaleDateString('ro-RO')}",
    "durata": "${answers.durata}",
    "tipul_lectiei": "Predare-învățare"
  },
  "competente_specifice": ["..."],
  "obiective_operationale": [{"cod": "O1", "text": "..."}],
  "resurse": {
    "materiale": ["..."],
    "procedurale": ["..."],
    "temporale": "${answers.durata}"
  },
  "evaluare": {"tip": "...", "instrument": "..."},
  "desfasurarea_lectiei": [
    {
      "etapa": "Moment organizatoric",
      "durata_minute": 2,
      "activitate_profesor": "...",
      "activitate_elevi": "...",
      "metode": ["..."],
      "materiale": ["..."]
    }
  ]
}`
}

export const YEARLY_PLAN_SYSTEM_PROMPT = `Ești expert în curriculum național român. Generezi planificări anuale conform programei școlare OMEN. Răspunzi EXCLUSIV cu JSON valid, fără text suplimentar, fără markdown backticks.`

export function buildYearlyPlanPrompt(answers: {
  materia: string
  clasa: string
  nr_ore_sapt: number
  manual: string
  profesor?: string
  scoala?: string
}): string {
  return `Generează o planificare anuală completă în format JSON pentru:
- Materia: ${answers.materia}
- Clasa: ${answers.clasa}
- Ore/săptămână: ${answers.nr_ore_sapt}
- Manual: ${answers.manual}

Returnează JSON cu exact această structură:
{
  "header": {
    "scoala": "${answers.scoala || 'Școala Generală'}",
    "profesor": "${answers.profesor || 'Profesor'}",
    "materia": "${answers.materia}",
    "clasa": "${answers.clasa}",
    "an_scolar": "2024-2025",
    "nr_ore_sapt": ${answers.nr_ore_sapt},
    "manual": "${answers.manual}"
  },
  "unitati_invatare": [
    {
      "nr": 1,
      "unitatea": "...",
      "competente_specifice": ["..."],
      "continuturi": ["..."],
      "nr_ore": 10,
      "saptamani": "1-4",
      "semestru": 1,
      "observatii": ""
    }
  ]
}`
}

export const ACTIVITIES_SYSTEM_PROMPT = `Ești expert în pedagogie activă și metode interactive de predare. Generezi activități didactice creative și eficiente. Răspunzi EXCLUSIV cu JSON valid, fără text suplimentar, fără markdown backticks.`

export function buildActivitiesPrompt(answers: {
  subiect: string
  clasa: string
  materia: string
  tipuri_activitate: string[]
  nr_elevi: string
  timp_disponibil: number
  materiale: string[]
}): string {
  return `Generează 2-3 variante de activități interactive în format JSON pentru:
- Subiect/Temă: ${answers.subiect}
- Clasa: ${answers.clasa}
- Materia: ${answers.materia}
- Tipuri de activitate: ${answers.tipuri_activitate.join(', ')}
- Nr. elevi: ${answers.nr_elevi}
- Timp disponibil: ${answers.timp_disponibil} minute
- Materiale disponibile: ${answers.materiale.join(', ')}

Returnează JSON cu exact această structură:
{
  "activitati": [
    {
      "titlu": "...",
      "tip": "...",
      "durata_minute": ${answers.timp_disponibil},
      "obiectiv_pedagogic": "...",
      "descriere_scurta": "...",
      "pasi": [
        {
          "pas": 1,
          "timp_minute": 5,
          "descriere": "...",
          "rol_profesor": "...",
          "rol_elevi": "..."
        }
      ],
      "materiale_necesare": ["..."],
      "diferentiere": {
        "elevi_avansati": "...",
        "elevi_ces": "..."
      },
      "evaluare": "..."
    }
  ]
}`
}
