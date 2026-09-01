export type SyncCadence = 'manual' | 'daily' | 'weekly'
export type ReminderCadence = 'daily' | 'weekly'
export type BillingPlan = 'starter' | 'pro'

export interface AutomationSettings {
  cloudSyncEnabled: boolean
  syncCadence: SyncCadence
  reminderEnabled: boolean
  reminderCadence: ReminderCadence
  gmailEnabled: boolean
  billingPlan: BillingPlan
  lastSyncAt: string | null
  lastReminderAt: string | null
}

export const AUTOMATION_STORAGE_KEY = 'job-tracker-pro-settings'

export const defaultAutomationSettings: AutomationSettings = {
  cloudSyncEnabled: true,
  syncCadence: 'daily',
  reminderEnabled: true,
  reminderCadence: 'daily',
  gmailEnabled: false,
  billingPlan: 'pro',
  lastSyncAt: null,
  lastReminderAt: null,
}

export function loadAutomationSettings(): AutomationSettings {
  try {
    const raw = localStorage.getItem(AUTOMATION_STORAGE_KEY)
    if (!raw) return defaultAutomationSettings

    const parsed = JSON.parse(raw) as Partial<AutomationSettings>
    return {
      ...defaultAutomationSettings,
      ...parsed,
    }
  } catch {
    return defaultAutomationSettings
  }
}

export function saveAutomationSettings(settings: AutomationSettings): void {
  localStorage.setItem(AUTOMATION_STORAGE_KEY, JSON.stringify(settings))
}
