import { Cloud, Bell, Mail, CreditCard, CheckCircle2, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  defaultAutomationSettings,
  loadAutomationSettings,
  saveAutomationSettings,
  type AutomationSettings,
} from '../lib/proSettings'

const syncOptions = [
  { value: 'manual', label: 'Manual sync' },
  { value: 'daily', label: 'Daily sync' },
  { value: 'weekly', label: 'Weekly sync' },
] as const

const reminderOptions = [
  { value: 'daily', label: 'Daily reminders' },
  { value: 'weekly', label: 'Weekly digest' },
] as const

const planOptions = [
  { value: 'starter', label: 'Starter' },
  { value: 'pro', label: 'Pro' },
] as const

export function ProfessionalPanel() {
  const [settings, setSettings] = useState<AutomationSettings>(defaultAutomationSettings)
  const [savedAt, setSavedAt] = useState<string | null>(null)

  useEffect(() => {
    setSettings(loadAutomationSettings())
  }, [])

  const statusCards = useMemo(
    () => [
      {
        icon: Cloud,
        title: 'Cloud sync',
        value: settings.cloudSyncEnabled ? 'Enabled' : 'Disabled',
        tone: settings.cloudSyncEnabled ? 'green' : 'gray',
      },
      {
        icon: Bell,
        title: 'Reminders',
        value: settings.reminderEnabled ? 'On' : 'Off',
        tone: settings.reminderEnabled ? 'amber' : 'gray',
      },
      {
        icon: Mail,
        title: 'Gmail',
        value: settings.gmailEnabled ? 'Connected' : 'Not connected',
        tone: settings.gmailEnabled ? 'purple' : 'gray',
      },
      {
        icon: CreditCard,
        title: 'Plan',
        value: settings.billingPlan === 'pro' ? 'Pro' : 'Starter',
        tone: settings.billingPlan === 'pro' ? 'blue' : 'gray',
      },
    ],
    [settings],
  )

  function update<K extends keyof AutomationSettings>(key: K, value: AutomationSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function handleSave() {
    const next = {
      ...settings,
      lastSyncAt: settings.cloudSyncEnabled ? new Date().toISOString() : settings.lastSyncAt,
      lastReminderAt: settings.reminderEnabled ? new Date().toISOString() : settings.lastReminderAt,
    }
    setSettings(next)
    saveAutomationSettings(next)
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
  }

  return (
    <section className="rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Professional controls
          </p>
          <h2 className="mt-1 text-base font-medium text-zinc-900 sm:text-lg dark:text-zinc-100">
            Sync, reminders, and billing
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
          <Sparkles size={14} />
          SaaS-ready configuration
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {statusCards.map(({ icon: Icon, title, value, tone }) => {
          const toneClasses = {
            green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
            amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
            purple: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
            blue: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
            gray: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
          }[tone]

          return (
            <div key={title} className="min-w-0 rounded-xl border border-zinc-200 bg-zinc-50 p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-800/60">
              <div className="flex items-center justify-between gap-1.5">
                <Icon size={16} className="shrink-0 text-zinc-600 dark:text-zinc-400" />
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${toneClasses}`}>
                  {value}
                </span>
              </div>
              <p className="mt-2.5 truncate text-xs font-medium text-zinc-900 sm:mt-3 sm:text-sm dark:text-zinc-100">{title}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/60">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Connection settings</h3>

          <div className="mt-4 space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">Cloud sync enabled</span>
              <input
                type="checkbox"
                checked={settings.cloudSyncEnabled}
                onChange={(event) => update('cloudSyncEnabled', event.target.checked)}
                className="h-4 w-4 shrink-0 accent-blue-600"
              />
            </label>

            <label className="block text-sm text-zinc-700 dark:text-zinc-300">
              <span className="mb-1 block">Sync cadence</span>
              <select
                value={settings.syncCadence}
                onChange={(event) => update('syncCadence', event.target.value as AutomationSettings['syncCadence'])}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:ring-blue-900/30"
              >
                {syncOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm text-zinc-700 dark:text-zinc-300">
              <span className="mb-1 block">Billing plan</span>
              <select
                value={settings.billingPlan}
                onChange={(event) => update('billingPlan', event.target.value as AutomationSettings['billingPlan'])}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:ring-blue-900/30"
              >
                {planOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/60">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Automation settings</h3>

          <div className="mt-4 space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">Email reminders</span>
              <input
                type="checkbox"
                checked={settings.reminderEnabled}
                onChange={(event) => update('reminderEnabled', event.target.checked)}
                className="h-4 w-4 shrink-0 accent-amber-600"
              />
            </label>

            <label className="block text-sm text-zinc-700 dark:text-zinc-300">
              <span className="mb-1 block">Reminder cadence</span>
              <select
                value={settings.reminderCadence}
                onChange={(event) => update('reminderCadence', event.target.value as AutomationSettings['reminderCadence'])}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:ring-blue-900/30"
              >
                {reminderOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">Gmail ingestion</span>
              <input
                type="checkbox"
                checked={settings.gmailEnabled}
                onChange={(event) => update('gmailEnabled', event.target.checked)}
                className="h-4 w-4 shrink-0 accent-violet-600"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 dark:border-blue-900/50 dark:bg-blue-950/30">
        <div className="min-w-0">
          <p className="text-sm font-medium text-blue-900 dark:text-blue-200">Automation status</p>
          <p className="text-xs text-blue-700 dark:text-blue-300">
            {settings.cloudSyncEnabled ? 'Synced to local professional profile' : 'Sync paused'}
          </p>
          {savedAt && <p className="mt-1 text-[11px] text-blue-700 dark:text-blue-300">Saved at {savedAt}</p>}
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto sm:justify-start"
        >
          <CheckCircle2 size={16} />
          Save settings
        </button>
      </div>
    </section>
  )
}
