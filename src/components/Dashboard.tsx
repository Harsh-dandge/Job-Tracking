import { Inbox } from 'lucide-react'
import { useMemo } from 'react'
import type { Application, View } from '../types'
import { useApplications } from '../lib/useApplications'
import { ApplicationsTable } from './ApplicationsTable'
import { KpiCard } from './KpiCard'
import { ProfessionalPanel } from './ProfessionalPanel'
import { StatusFlowChart } from './StatusFlowChart'
import { CompanyPerformanceChart } from './CompanyPerformanceChart'
import { EmailPerformanceChart } from './EmailPerformanceChart'
import { ResumePerformanceChart } from './ResumePerformanceChart'

interface DashboardProps {
  onNavigate: (view: View) => void
}

function percent(part: number, total: number): number {
  if (total === 0) return 0
  return Math.round((part / total) * 100)
}

function byAppliedDateDesc(a: Application, b: Application): number {
  return b.appliedDate.localeCompare(a.appliedDate)
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { applications } = useApplications()

  const stats = useMemo(() => {
    const total = applications.length
    const interview = applications.filter((app) => app.status === 'interview').length
    const offered = applications.filter((app) => app.status === 'offered').length
    const rejected = applications.filter((app) => app.status === 'rejected').length
    const followUpsDue = applications.filter((app) => {
      if (app.status !== 'applied') return false
      const diffDays =
        (Date.now() - new Date(app.appliedDate).getTime()) / (1000 * 60 * 60 * 24)
      return diffDays >= 7
    }).length
    return { total, interview, offered, rejected, followUpsDue }
  }, [applications])

  const recent = useMemo(
    () => [...applications].sort(byAppliedDateDesc).slice(0, 10),
    [applications],
  )

  const proHighlights = [
    { title: 'Cloud sync ready', detail: 'Supabase + Postgres integration target', status: 'Planned' },
    { title: 'Email reminders', detail: 'Follow-up nudges and weekly summaries', status: 'Queued' },
    { title: 'Gmail ingestion', detail: 'Auto-import job emails and threads', status: 'Roadmap' },
    { title: 'Billing layer', detail: 'Pro plan for teams and customers', status: 'Next' },
  ]

  const workspaceHealth = [
    { label: 'Sync status', value: 'Local-first', tone: 'blue' },
    { label: 'Reminder engine', value: 'Queued', tone: 'amber' },
    { label: 'Inbox parser', value: 'Planned', tone: 'purple' },
    { label: 'Plan status', value: 'Pro', tone: 'green' },
  ]

  if (applications.length === 0) {
    return (
      <div className="rounded-[12px] border border-zinc-200 bg-white px-8 py-16 text-center">
        <Inbox className="mx-auto text-zinc-300" size={36} strokeWidth={1.5} />
        <h2 className="mt-4 text-lg font-medium text-zinc-900">No applications yet</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Track roles as you apply so you can see progress at a glance.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Add your first application
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total applications"
          count={stats.total}
          percent={percent(stats.total, stats.total)}
        />
        <KpiCard
          label="Interviewing"
          count={stats.interview}
          percent={percent(stats.interview, stats.total)}
        />
        <KpiCard
          label="Offered"
          count={stats.offered}
          percent={percent(stats.offered, stats.total)}
        />
        <KpiCard
          label="Follow-ups due"
          count={stats.followUpsDue}
          percent={percent(stats.followUpsDue, Math.max(stats.total, 1))}
        />
      </div>

      <section className="rounded-[12px] border border-zinc-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Pipeline health
            </p>
            <h2 className="mt-1 text-lg font-medium text-zinc-900">Career momentum</h2>
          </div>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            Stage 3 prep
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase text-zinc-500">Active pipeline</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">{stats.total}</p>
            <p className="mt-1 text-xs text-zinc-600">Tracked roles in motion</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase text-zinc-500">Hot leads</p>
            <p className="mt-2 text-2xl font-semibold text-purple-700">{stats.interview}</p>
            <p className="mt-1 text-xs text-zinc-600">In interview loop</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase text-zinc-500">Offer signal</p>
            <p className="mt-2 text-2xl font-semibold text-green-700">{stats.offered}</p>
            <p className="mt-1 text-xs text-zinc-600">Potential wins</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase text-zinc-500">Need attention</p>
            <p className="mt-2 text-2xl font-semibold text-amber-700">{stats.followUpsDue}</p>
            <p className="mt-1 text-xs text-zinc-600">Applications older than 7 days</p>
          </div>
        </div>
      </section>

      {/* Visualizations */}
      <ProfessionalPanel />

      <StatusFlowChart applications={applications} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CompanyPerformanceChart applications={applications} />
        <EmailPerformanceChart applications={applications} />
      </div>

      <ResumePerformanceChart applications={applications} />

      <section className="rounded-[12px] border border-zinc-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Professional roadmap
            </p>
            <h2 className="mt-1 text-lg font-medium text-zinc-900">Next stage capabilities</h2>
          </div>
        </div>

        <div className="mb-4 grid gap-3 md:grid-cols-4">
          {workspaceHealth.map((item) => {
            const toneClasses = {
              blue: 'bg-blue-50 text-blue-700',
              amber: 'bg-amber-50 text-amber-700',
              purple: 'bg-violet-50 text-violet-700',
              green: 'bg-emerald-50 text-emerald-700',
            }[item.tone]

            return (
              <div key={item.label} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <p className="text-xs uppercase tracking-wide text-zinc-500">{item.label}</p>
                <p className={`mt-2 inline-flex rounded-full px-2 py-1 text-xs font-medium ${toneClasses}`}>
                  {item.value}
                </p>
              </div>
            )
          })}
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {proHighlights.map((item) => (
            <div key={item.title} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-zinc-900">{item.title}</p>
                <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-700">
                  {item.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 className="text-base font-medium text-zinc-900">Recent applications</h2>
          <button
            type="button"
            onClick={() => onNavigate('applications')}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            View all
          </button>
        </div>
        <ApplicationsTable applications={recent} variant="compact" />
      </section>
    </div>
  )
}
