import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { Application } from '../types'
import { useTheme } from '../lib/ThemeContext'

interface ResumePerformanceChartProps {
  applications: Application[]
}

function rateColor(rate: number): string {
  if (rate >= 30) return '#10b981'
  if (rate >= 15) return '#f59e0b'
  return '#6366f1'
}

export function ResumePerformanceChart({
  applications,
}: ResumePerformanceChartProps) {
  const { theme } = useTheme()
  const chartTheme = theme === "dark"
    ? { grid: "#27272a", tick: "#a1a1aa", tooltipBg: "#18181b", tooltipBorder: "#3f3f46", cursor: "rgba(255,255,255,0.06)" }
    : { grid: "#f4f4f5", tick: "#71717a", tooltipBg: "#ffffff", tooltipBorder: "#e4e4e7", cursor: "rgba(0,0,0,0.04)" }

  const resumeStats = new Map<
    string,
    {
      tag: string
      used: number
      interviews: number
      offers: number
      interviewRate: number
      offerRate: number
    }
  >()

  applications.forEach((app) => {
    const existing = resumeStats.get(app.resumeTag) ?? {
      tag: app.resumeTag,
      used: 0,
      interviews: 0,
      offers: 0,
      interviewRate: 0,
      offerRate: 0,
    }

    existing.used += 1
    if (app.status === 'interview') existing.interviews += 1
    if (app.status === 'offered') existing.offers += 1

    existing.interviewRate = (existing.interviews / existing.used) * 100
    existing.offerRate = (existing.offers / existing.used) * 100

    resumeStats.set(app.resumeTag, existing)
  })

  const data = Array.from(resumeStats.values()).sort((a, b) => b.used - a.used)

  if (data.length === 0) {
    return (
      <div className="rounded-[14px] border border-zinc-200/80 bg-white p-4 sm:p-6">
        <h3 className="text-base font-medium text-zinc-900">
          Resume performance
        </h3>
        <p className="mt-2 text-sm text-zinc-500">No data yet</p>
      </div>
    )
  }

  const radialData = data.slice(0, 6).map((stat) => ({
    tag: stat.tag,
    interviewRate: Math.round(stat.interviewRate),
    fill: rateColor(stat.interviewRate),
  }))

  return (
    <div className="relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Resume A/B testing
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900">
            Resume performance
          </h3>
        </div>
        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700">
          Which resume wins?
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {data.map((stat) => (
            <div
              key={stat.tag}
              className="group relative rounded-xl border border-zinc-100 bg-gradient-to-br from-white to-zinc-50/40 p-3.5 transition-all duration-300 hover:border-zinc-200 hover:shadow-sm sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-sm font-medium text-zinc-900" title={stat.tag}>
                  {stat.tag}
                </p>
                <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                  {stat.used} sent
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-xs text-zinc-500">Interview</span>
                    <span
                      className="shrink-0 text-sm font-semibold"
                      style={{ color: rateColor(stat.interviewRate) }}
                    >
                      {stat.interviews} · {stat.interviewRate.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(stat.interviewRate, 100)}%`,
                        background: rateColor(stat.interviewRate),
                      }}
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-xs text-zinc-500">Offers</span>
                    <span className="shrink-0 text-sm font-semibold text-emerald-600">
                      {stat.offers} · {stat.offerRate.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                      style={{ width: `${Math.min(stat.offerRate, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/30 p-3.5 sm:p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
            Interview rate comparison
          </p>
          <div className="relative w-full overflow-hidden">
            <ResponsiveContainer
              width="100%"
              height={Math.max(200, data.length * 38)}
              minHeight={200}
            >
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={chartTheme.grid}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: chartTheme.tick }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="tag"
                  width={90}
                  tick={{ fontSize: 11, fill: chartTheme.tick }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartTheme.tooltipBg,
                    border: `1px solid ${chartTheme.tooltipBorder}`,
                    borderRadius: '10px',
                    boxShadow: '0 8px 24px -8px rgba(0,0,0,0.12)',
                    fontSize: '12px',
                  }}
                  cursor={{ fill: chartTheme.cursor }}
                  formatter={(value) => [`${(value as number).toFixed(1)}%`, '']}
                />
                <Bar dataKey="interviewRate" radius={[0, 6, 6, 0]}>
                  {data.map((entry, idx) => (
                    <Cell key={idx} fill={rateColor(entry.interviewRate)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {radialData.length > 0 && (
            <div className="mt-3 relative">
              <div className="scroll-container-touch flex flex-nowrap items-center gap-2 pb-1">
                {radialData.map((entry) => (
                  <div
                    key={entry.tag}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200/60 bg-white/90 px-2.5 py-1.5 shadow-2xs"
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: entry.fill }}
                      aria-hidden
                    />
                    <p className="whitespace-nowrap text-xs text-zinc-700">
                      <span className="font-medium">{entry.tag}</span>{' '}
                      <span className="text-zinc-500">{entry.interviewRate}%</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
