import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { Application } from '../types'
import { useTheme } from '../lib/ThemeContext'

interface ApplicationsOverTimeChartProps {
  applications: Application[]
}

function formatShortDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function ApplicationsOverTimeChart({
  applications,
}: ApplicationsOverTimeChartProps) {
  const { theme } = useTheme()
  const chartTheme = theme === "dark"
    ? { grid: "#27272a", tick: "#a1a1aa", tooltipBg: "#18181b", tooltipBorder: "#3f3f46", cursor: "rgba(255,255,255,0.06)" }
    : { grid: "#f4f4f5", tick: "#71717a", tooltipBg: "#ffffff", tooltipBorder: "#e4e4e7", cursor: "rgba(0,0,0,0.04)" }

  if (applications.length === 0) {
    return (
      <div className="rounded-[14px] border border-zinc-200/80 bg-white p-6">
        <h3 className="text-base font-medium text-zinc-900">
          Applications over time
        </h3>
        <p className="mt-2 text-sm text-zinc-500">No data yet</p>
      </div>
    )
  }

  const sorted = [...applications].sort((a, b) =>
    a.appliedDate.localeCompare(b.appliedDate),
  )

  const series = new Map<string, { applied: number; interview: number; offered: number }>()
  sorted.forEach((app) => {
    const existing = series.get(app.appliedDate) ?? {
      applied: 0,
      interview: 0,
      offered: 0,
    }
    existing.applied += 1
    if (app.status === 'interview') existing.interview += 1
    if (app.status === 'offered') existing.offered += 1
    series.set(app.appliedDate, existing)
  })

  let running = { applied: 0, interview: 0, offered: 0 }
  const data: { date: string; label: string; applied: number; interview: number; offered: number }[] =
    []

  series.forEach((value, date) => {
    running = {
      applied: running.applied + value.applied,
      interview: running.interview + value.interview,
      offered: running.offered + value.offered,
    }
    data.push({
      date,
      label: formatShortDate(date),
      applied: running.applied,
      interview: running.interview,
      offered: running.offered,
    })
  })

  const lastWeek = data.slice(-7).reduce((sum, d) => sum + d.applied, 0)
  const prevWeek =
    data.length > 7
      ? data.slice(-14, -7).reduce((sum, d) => sum + d.applied, 0)
      : 0
  const trend =
    prevWeek === 0
      ? lastWeek > 0
        ? 'up'
        : 'flat'
      : lastWeek > prevWeek
        ? 'up'
        : lastWeek < prevWeek
          ? 'down'
          : 'flat'

  return (
    <div className="relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Trajectory
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900">
            Applications over time
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <LegendDot color="#3b82f6" label="Applied" />
          <LegendDot color="#f59e0b" label="Interview" />
          <LegendDot color="#10b981" label="Offered" />
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-end gap-2">
        <p className="text-2xl font-semibold text-zinc-900 sm:text-3xl">{lastWeek}</p>
        <p className="pb-1 text-xs text-zinc-500">apps this week</p>
        <span
          className={`mb-1 ml-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
            trend === 'up'
              ? 'bg-emerald-50 text-emerald-700'
              : trend === 'down'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-zinc-100 text-zinc-600'
          }`}
        >
          {trend === 'up' ? 'Trending up' : trend === 'down' ? 'Trending down' : 'Steady'}
        </span>
      </div>

      <div className="relative w-full overflow-hidden">
        <ResponsiveContainer width="100%" height={220} minHeight={220}>
          <AreaChart
            data={data}
            margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="grad-applied" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="grad-interview" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="grad-offered" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: chartTheme.tick }}
              axisLine={false}
              tickLine={false}
              minTickGap={16}
              padding={{ left: 10, right: 10 }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: chartTheme.tick }}
              axisLine={false}
              tickLine={false}
              width={36}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: chartTheme.tooltipBg,
                border: `1px solid ${chartTheme.tooltipBorder}`,
                borderRadius: '10px',
                boxShadow: '0 8px 24px -8px rgba(0,0,0,0.12)',
                fontSize: '12px',
              }}
              cursor={{ stroke: chartTheme.tick, strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="applied"
              stroke="#3b82f6"
              strokeWidth={2.25}
              fill="url(#grad-applied)"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
            <Area
              type="monotone"
              dataKey="interview"
              stroke="#f59e0b"
              strokeWidth={2.25}
              fill="url(#grad-interview)"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
            <Area
              type="monotone"
              dataKey="offered"
              stroke="#10b981"
              strokeWidth={2.25}
              fill="url(#grad-offered)"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-50 px-2 py-0.5 text-xs text-zinc-600">
      <span
        className="size-2 rounded-full"
        style={{ background: color }}
        aria-hidden
      />
      {label}
    </span>
  )
}
