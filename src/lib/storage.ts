import type { Application, StoredData } from '../types'

export const STORAGE_KEY = 'job-tracker-data'

export function loadData(): StoredData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredData
    if (!parsed || !Array.isArray(parsed.applications)) return null
    return {
      applications: parsed.applications,
      demoIds: Array.isArray(parsed.demoIds) ? parsed.demoIds : [],
    }
  } catch {
    return null
  }
}

export function saveData(data: StoredData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function createDemoData(): StoredData {
  const now = new Date().toISOString()
  const applications: Application[] = [
    {
      id: crypto.randomUUID(),
      company: 'Stripe',
      jobTitle: 'Backend Engineer',
      jobId: 'SE-2041',
      appliedDate: '2026-08-28',
      emailUsed: 'harsh@gmail.com',
      resumeTag: 'v3-general',
      hasReferral: true,
      referrerName: 'Alex Chen',
      status: 'applied',
      notes: 'Reached out after seeing the payments platform post.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      company: 'Notion',
      jobTitle: 'Full Stack Engineer',
      jobId: 'ENG-889',
      appliedDate: '2026-08-22',
      emailUsed: 'harsh@gmail.com',
      resumeTag: 'v3-general',
      hasReferral: false,
      status: 'interview',
      notes: 'Phone screen scheduled for next week.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      company: 'Figma',
      jobTitle: 'Product Engineer',
      appliedDate: '2026-08-15',
      emailUsed: 'harsh.uni@university.edu',
      resumeTag: 'v2-frontend',
      hasReferral: false,
      status: 'offered',
      notes: 'Verbal offer; waiting on written details.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      company: 'Databricks',
      jobTitle: 'Software Engineer, New Grad',
      jobId: 'NG-112',
      appliedDate: '2026-08-10',
      emailUsed: 'harsh.uni@university.edu',
      resumeTag: 'v3-general',
      hasReferral: false,
      status: 'rejected',
      notes: 'Automated rejection after OA.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      company: 'Linear',
      jobTitle: 'Frontend Engineer',
      appliedDate: '2026-08-25',
      emailUsed: 'harsh@gmail.com',
      resumeTag: 'v2-frontend',
      hasReferral: true,
      referrerName: 'Priya Shah',
      status: 'applied',
      createdAt: now,
      updatedAt: now,
    },
  ]

  return {
    applications,
    demoIds: applications.map((app) => app.id),
  }
}

export function applicationsToCsv(applications: Application[]): string {
  const headers = [
    'id',
    'company',
    'jobTitle',
    'jobId',
    'appliedDate',
    'emailUsed',
    'resumeTag',
    'hasReferral',
    'referrerName',
    'status',
    'notes',
    'createdAt',
    'updatedAt',
  ]

  const rows = applications.map((app) =>
    headers.map((key) => escapeCsvCell(valueForCsv(app, key))),
  )

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
}

function valueForCsv(app: Application, key: string): string {
  const value = app[key as keyof Application]
  if (value === undefined || value === null) return ''
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  return String(value)
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
