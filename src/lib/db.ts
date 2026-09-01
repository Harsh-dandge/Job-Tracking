import Dexie, { type Table } from 'dexie'
import type { Application, ApplicationStatus } from '../types'

export interface StatusHistory {
  id?: number
  applicationId: string
  status: ApplicationStatus
  note?: string
  changedAt: string
}

export interface InterviewNote {
  id?: number
  applicationId: string
  interviewerName?: string
  rating?: number // 1-5
  notes: string
  date: string
  attachmentPath?: string
}

export interface NextAction {
  id?: number
  applicationId: string
  actionType: 'follow-up' | 'interview-prep' | 'other'
  description?: string
  dueDate: string
  completed: boolean
  completedDate?: string
}

export interface ResumeStats {
  tag: string
  usageCount: number
  interviewCount: number
  offerCount: number
  retired: boolean
}

export class JobTrackerDB extends Dexie {
  applications!: Table<Application>
  statusHistory!: Table<StatusHistory>
  interviewNotes!: Table<InterviewNote>
  nextActions!: Table<NextAction>

  constructor() {
    super('JobTrackerDB')
    this.version(1).stores({
      applications: 'id, appliedDate, emailUsed, resumeTag, status',
      statusHistory: '++id, applicationId, changedAt',
      interviewNotes: '++id, applicationId, date',
      nextActions: '++id, applicationId, dueDate, completed',
    })
  }

  async migrateFromLocalStorage(data: any) {
    if (!data || !data.applications) return

    // Migrate applications
    const applications = data.applications.map((app: any) => ({
      ...app,
      id: app.id || `app_${Date.now()}_${Math.random()}`,
    }))

    await this.applications.bulkAdd(applications)

    // Create initial status history for each application
    const statusHistories: StatusHistory[] = applications.map((app: any) => ({
      applicationId: app.id,
      status: app.status || 'applied',
      note: 'Initial status',
      changedAt: app.createdAt || new Date().toISOString(),
    }))

    await this.statusHistory.bulkAdd(statusHistories)
  }

  async getResumeStats(): Promise<ResumeStats[]> {
    const apps = await this.applications.toArray()
    const statsMap = new Map<string, ResumeStats>()

    for (const app of apps) {
      if (!app.resumeTag) continue

      const stat = statsMap.get(app.resumeTag) || {
        tag: app.resumeTag,
        usageCount: 0,
        interviewCount: 0,
        offerCount: 0,
        retired: false,
      }

      stat.usageCount++
      if (app.status === 'interview') stat.interviewCount++
      if (app.status === 'offered') stat.offerCount++

      statsMap.set(app.resumeTag, stat)
    }

    return Array.from(statsMap.values())
  }

  async getEmailStats() {
    const apps = await this.applications.toArray()
    const statsMap = new Map<
      string,
      { email: string; total: number; interviews: number; offers: number }
    >()

    for (const app of apps) {
      const stat = statsMap.get(app.emailUsed) || {
        email: app.emailUsed,
        total: 0,
        interviews: 0,
        offers: 0,
      }

      stat.total++
      if (app.status === 'interview') stat.interviews++
      if (app.status === 'offered') stat.offers++

      statsMap.set(app.emailUsed, stat)
    }

    return Array.from(statsMap.values())
  }

  async getCompanyStats() {
    const apps = await this.applications.toArray()
    const statsMap = new Map<
      string,
      { company: string; total: number; interviews: number; offers: number }
    >()

    for (const app of apps) {
      const stat = statsMap.get(app.company) || {
        company: app.company,
        total: 0,
        interviews: 0,
        offers: 0,
      }

      stat.total++
      if (app.status === 'interview') stat.interviews++
      if (app.status === 'offered') stat.offers++

      statsMap.set(app.company, stat)
    }

    return Array.from(statsMap.values())
  }
}

export const db = new JobTrackerDB()
