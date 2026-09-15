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

interface EmailPerformanceChartProps {
  applications: Application[]
}

function rateColor(rate: number): string {
  if (rate >= 30) return '#10b981'
  if (rate >= 15) return '#f59e0b'
  return '#f43f5e'
}

export function EmailPerformanceChart({
  applications,
}: EmailPerformanceChartProps) {
  const { theme } = useTheme()
  const chartTheme = theme === "dark"
    ? { grid: "#27272a", tick: "#a1a1aa", tooltipBg: "#18181b", tooltipBorder: "#3f3f46", cursor: "rgba(255,255,255,0.06)" }
    : { grid: "#f4f4f5", tick: "#71717a", tooltipBg: "#ffffff", tooltipBorder: "#e4e4e7", cursor: "rgba(0,0,0,0.04)" }

  const emailStats = new Map<
    string,
    {
      email: string
      applied: number
      interviews: number
      offers: number
      interviewRate: number
      offerRate: number
    }
  >()

  applications.forEach((app) => {
    const existing = emailStats.get(app.emailUsed) ?? {
      email: app.emailUsed,
      applied: 0,
      interviews: 0,
      offers: 0,
      interviewRate: 0,
      offerRate: 0,
    }

    existing.applied += 1
    if (app.status === 'interview') existing.interviews += 1
    if (app.status === 'offered') existing.offers += 1

    existing.interviewRate = (existing.interviews / existing.applied) * 100
    existing.offerRate = (existing.offers / existing.applied) * 100

    emailStats.set(app.emailUsed, existing)
  })

  const data = Array.from(emailStats.values()).sort((a, b) => b.applied - a.applied)

  if (data.length === 0) {
    return (
      <div className="rounded-[14px] border border-zinc-200/80 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-100">
          Performance by email
        </h3>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">No data yet</p>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Identity performance
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900 dark:text-zinc-100">
            Performance by email
          </h3>
        </div>
        <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700 dark:bg-violet-950/30 dark:text-violet-300">
          Interview rate bar
        </span>
      </div>

      <div className="space-y-5">
        {/* Desktop / Tablet Table View (sm+) */}
        <div className="hidden sm:block">
          <div className="overflow-x-auto rounded-xl border border-zinc-100 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 bg-zinc-50/50 text-xs font-medium uppercase text-zinc-500 dark:bg-zinc-950/40 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="px-3 py-2.5 text-left">Email</th>
                  <th className="px-3 py-2.5 text-right">Applied</th>
                  <th className="px-3 py-2.5 text-right">Interviews</th>
                  <th className="px-3 py-2.5 text-right">Interview rate</th>
                  <th className="px-3 py-2.5 text-right">Offers</th>
                  <th className="px-3 py-2.5 text-right">Offer rate</th>
                </tr>
              </thead>
              <tbody>
                {data.map((stat) => (
                  <tr
                    key={stat.email}
                    className="border-b border-zinc-50 transition-colors last:border-b-0 hover:bg-zinc-50/60 dark:border-zinc-800/60 dark:hover:bg-zinc-800/40"
                  >
                    <td className="px-3 py-3 font-medium text-zinc-900 truncate max-w-[200px] dark:text-zinc-100" title={stat.email}>
                      {stat.email}
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-600 dark:text-zinc-300">
                      {stat.applied}
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-600 dark:text-zinc-300">
                      {stat.interviews}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-zinc-100">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.min(stat.interviewRate, 100)}%`,
                              background: rateColor(stat.interviewRate),
                            }}
                          />
                        </div>
                        <span
                          className="rounded-full px-2 py-0.5 text-xs font-medium"
                          style={{
                            color: rateColor(stat.interviewRate),
                            background: `${rateColor(stat.interviewRate)}15`,
                          }}
                        >
                          {stat.interviewRate.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-600 dark:text-zinc-300">
                      {stat.offers}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        {stat.offerRate.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Stacked Card View (<sm) - Option B */}
        <div className="space-y-3 sm:hidden">
          {data.map((stat) => (
            <div
              key={stat.email}
              className="rounded-xl border border-zinc-100 bg-zinc-50/50 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-zinc-900 text-sm truncate" title={stat.email}>
                  {stat.email}
                </p>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  {stat.offerRate.toFixed(0)}% offer
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white p-2 border border-zinc-100">
                  <p className="text-zinc-500 text-[10px] uppercase">Applied</p>
                  <p className="text-sm font-semibold text-zinc-900 mt-0.5">{stat.applied}</p>
                </div>
                <div className="rounded-lg bg-white p-2 border border-zinc-100">
                  <p className="text-zinc-500 text-[10px] uppercase">Interviews</p>
                  <p className="text-sm font-semibold text-zinc-900 mt-0.5">{stat.interviews}</p>
                </div>
                <div className="rounded-lg bg-white p-2 border border-zinc-100">
                  <p className="text-zinc-500 text-[10px] uppercase">Offers</p>
                  <p className="text-sm font-semibold text-zinc-900 mt-0.5">{stat.offers}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-zinc-500">Interview rate</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(stat.interviewRate, 100)}%`,
                        background: rateColor(stat.interviewRate),
                      }}
                    />
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{
                      color: rateColor(stat.interviewRate),
                      background: `${rateColor(stat.interviewRate)}15`,
                    }}
                  >
                    {stat.interviewRate.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <h4 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Interview rate by email
          </h4>
          <div className="relative w-full overflow-hidden">
            <ResponsiveContainer width="100%" height={200} minHeight={200}>
              <BarChart
                data={data}
                margin={{ top: 15, right: 10, left: -20, bottom: 45 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={chartTheme.grid}
                  vertical={false}
                />
                <XAxis
                  dataKey="email"
                  angle={-35}
                  textAnchor="end"
                  height={50}
                  tick={{ fontSize: 10, fill: chartTheme.tick }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: string) =>
                    val.length > 12 ? `${val.slice(0, 10)}…` : val
                  }
                />
                <YAxis
                  tick={{ fontSize: 11, fill: chartTheme.tick }}
                  axisLine={false}
                  tickLine={false}
                  width={34}
                  unit="%"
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
                  formatter={(value) => `${(value as number).toFixed(1)}%`}
                />
                <Bar dataKey="interviewRate" radius={[6, 6, 0, 0]}>
                  {data.map((entry, idx) => (
                    <Cell key={idx} fill={rateColor(entry.interviewRate)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
