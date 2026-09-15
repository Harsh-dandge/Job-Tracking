import {
  Briefcase,
  Users,
  Trophy,
  AlarmClock,
  Inbox,
  Sparkles,
} from 'lucide-react'
import { useMemo } from 'react'
import type { Application, View } from '../types'
import { useApplications } from '../lib/useFirebaseApplications'
import { ApplicationsTable } from './ApplicationsTable'
import { KpiCard } from './KpiCard'
import { ProfessionalPanel } from './ProfessionalPanel'
import { StatusFlowChart } from './StatusFlowChart'
import { CompanyPerformanceChart } from './CompanyPerformanceChart'
import { EmailPerformanceChart } from './EmailPerformanceChart'
import { ResumePerformanceChart } from './ResumePerformanceChart'
import { ApplicationsOverTimeChart } from './ApplicationsOverTimeChart'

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

function buildSparkline(
  applications: Application[],
  predicate: (app: Application) => boolean,
  buckets = 14,
): number[] {
  if (applications.length === 0) return Array(buckets).fill(0)
  const sorted = [...applications].sort((a, b) =>
    a.appliedDate.localeCompare(b.appliedDate),
  )
  const start = new Date(sorted[0].appliedDate).getTime()
  const end = new Date(sorted[sorted.length - 1].appliedDate).getTime()
  const range = Math.max(end - start, 1)
  const counts = Array.from({ length: buckets }, () => 0)
  applications.forEach((app) => {
    if (!predicate(app)) return
    const t = new Date(app.appliedDate).getTime()
    const idx = Math.min(
      buckets - 1,
      Math.max(0, Math.floor(((t - start) / range) * buckets)),
    )
    counts[idx] += 1
  })
  return counts
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { applications } = useApplications()

  const stats = useMemo(() => {
    const total = applications.length
    const interview = applications.filter((app) => app.status === 'interview').length
    const offered = applications.filter((app) => app.status === 'offered').length
    const followUpsDue = applications.filter((app) => {
      if (app.status !== 'applied') return false
      const diffDays =
        (Date.now() - new Date(app.appliedDate).getTime()) / (1000 * 60 * 60 * 24)
      return diffDays >= 7
    }).length
    return { total, interview, offered, followUpsDue }
  }, [applications])

  const sparklines = useMemo(
    () => ({
      total: buildSparkline(applications, () => true),
      interview: buildSparkline(
        applications,
        (app) => app.status === 'interview' || app.status === 'offered',
      ),
      offered: buildSparkline(applications, (app) => app.status === 'offered'),
      followUps: buildSparkline(
        applications,
        (app) =>
          app.status === 'applied' &&
          (Date.now() - new Date(app.appliedDate).getTime()) /
            (1000 * 60 * 60 * 24) >=
            7,
      ),
    }),
    [applications],
  )

  const recent = useMemo(
    () => [...applications].sort(byAppliedDateDesc).slice(0, 8),
    [applications],
  )

  const trends = useMemo(() => {
    function compare(arr: number[]): { tone: 'up' | 'down' | 'flat'; label: string } {
      if (arr.length < 4) return { tone: 'flat', label: '—' }
      const half = Math.floor(arr.length / 2)
      const prev = arr.slice(0, half).reduce((s, v) => s + v, 0)
      const next = arr.slice(half).reduce((s, v) => s + v, 0)
      const diff = next - prev
      if (diff === 0) return { tone: 'flat', label: 'Steady' }
      const pct = prev === 0 ? 100 : Math.round((diff / prev) * 100)
      return {
        tone: diff > 0 ? 'up' : 'down',
        label: `${diff > 0 ? '+' : ''}${pct}%`,
      }
    }
    return {
      total: compare(sparklines.total),
      interview: compare(sparklines.interview),
      offered: compare(sparklines.offered),
      followUps: compare(sparklines.followUps),
    }
  }, [sparklines])

  if (applications.length === 0) {
    return (
      <div className="rounded-[14px] border border-dashed border-zinc-300 bg-white px-6 py-16 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:px-8 sm:py-20 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50">
          <Inbox className="text-blue-500 dark:text-blue-400" size={26} strokeWidth={1.75} />
        </div>
        <h2 className="mt-5 text-base font-semibold text-zinc-900 sm:text-lg dark:text-zinc-100">
          Start your job search pipeline
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
          Track every role you apply to and watch your pipeline come alive with
          charts, trends and follow-up nudges.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-transform hover:scale-[1.02]"
        >
          <Sparkles size={16} />
          Add your first application
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <div className="stagger-1">
          <KpiCard
            label="Total applications"
            count={stats.total}
            percent={percent(stats.total, stats.total)}
            icon={Briefcase}
            accent="blue"
            sparkline={sparklines.total}
            trend={trends.total.tone}
            trendValue={trends.total.label}
            subtitle="All-time tracked roles"
          />
        </div>
        <div className="stagger-2">
          <KpiCard
            label="Interviewing"
            count={stats.interview}
            percent={percent(stats.interview, stats.total)}
            icon={Users}
            accent="amber"
            sparkline={sparklines.interview}
            trend={trends.interview.tone}
            trendValue={trends.interview.label}
            subtitle="In the interview loop"
          />
        </div>
        <div className="stagger-3">
          <KpiCard
            label="Offers"
            count={stats.offered}
            percent={percent(stats.offered, stats.total)}
            icon={Trophy}
            accent="emerald"
            sparkline={sparklines.offered}
            trend={trends.offered.tone}
            trendValue={trends.offered.label}
            subtitle="Potential wins"
          />
        </div>
        <div className="stagger-4">
          <KpiCard
            label="Follow-ups due"
            count={stats.followUpsDue}
            percent={percent(stats.followUpsDue, Math.max(stats.total, 1))}
            icon={AlarmClock}
            accent="rose"
            sparkline={sparklines.followUps}
            trend={trends.followUps.tone}
            trendValue={trends.followUps.label}
            subtitle="Stalled over 7 days"
          />
        </div>
      </div>

      <section className="relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/30 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-5 dark:border-zinc-800 dark:from-zinc-900 dark:via-blue-950/30 dark:to-indigo-950/30">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Pipeline health
            </p>
            <h2 className="mt-1 text-base font-medium text-zinc-900 sm:text-lg dark:text-zinc-100">
              Career momentum at a glance
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-100 dark:bg-zinc-900/80 dark:text-blue-300 dark:ring-blue-900/50">
            <span className="size-1.5 rounded-full bg-blue-500 animate-pulse-soft" />
            Live snapshot
          </span>
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
          <Pillar
            label="Active pipeline"
            value={stats.total}
            tone="from-blue-500/10 to-transparent"
            text="text-blue-700 dark:text-blue-400"
            description="Tracked roles in motion"
          />
          <Pillar
            label="Hot leads"
            value={stats.interview}
            tone="from-amber-500/10 to-transparent"
            text="text-amber-700 dark:text-amber-400"
            description="In interview loop"
          />
          <Pillar
            label="Offer signal"
            value={stats.offered}
            tone="from-emerald-500/10 to-transparent"
            text="text-emerald-700 dark:text-emerald-400"
            description="Potential wins"
          />
          <Pillar
            label="Need attention"
            value={stats.followUpsDue}
            tone="from-rose-500/10 to-transparent"
            text="text-rose-700 dark:text-rose-400"
            description="Apps older than 7 days"
          />
        </div>
      </section>

      <ApplicationsOverTimeChart applications={applications} />

      <StatusFlowChart applications={applications} />

      <div className="grid gap-5 lg:gap-6 lg:grid-cols-2">
        <CompanyPerformanceChart applications={applications} />
        <EmailPerformanceChart applications={applications} />
      </div>

      <ResumePerformanceChart applications={applications} />

      <ProfessionalPanel />

      <section className="animate-fade-up">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-medium text-zinc-900 dark:text-zinc-100">
              Recent applications
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Latest 8 entries from your pipeline
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('applications')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50"
          >
            View all →
          </button>
        </div>
        <ApplicationsTable applications={recent} variant="compact" />
      </section>
    </div>
  )
}

function Pillar({
  label,
  value,
  description,
  tone,
  text,
}: {
  label: string
  value: number
  description: string
  tone: string
  text: string
}) {
  return (
    <div
      className={`group relative min-w-0 overflow-hidden rounded-xl border border-zinc-200/80 bg-gradient-to-br ${tone} p-3 sm:p-4 transition-transform duration-300 hover:-translate-y-0.5 dark:border-zinc-800`}
    >
      <p className="truncate text-[11px] font-medium uppercase tracking-wide text-zinc-500 sm:text-xs dark:text-zinc-400">
        {label}
      </p>
      <p className={`mt-1.5 text-xl font-semibold sm:mt-2 sm:text-2xl ${text}`}>
        {value}
      </p>
      <p className="mt-1 line-clamp-2 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">
        {description}
      </p>
    </div>
  )
}
