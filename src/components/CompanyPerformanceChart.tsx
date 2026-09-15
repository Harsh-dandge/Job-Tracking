import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { Application } from '../types'
import { useTheme } from '../lib/ThemeContext'

interface CompanyPerformanceChartProps {
  applications: Application[]
}

const STATUS_COLOR: Record<string, string> = {
  applied: '#3b82f6',
  interview: '#f59e0b',
  offered: '#10b981',
  rejected: '#f43f5e',
}

export function CompanyPerformanceChart({
  applications,
}: CompanyPerformanceChartProps) {
  const { theme } = useTheme()
  const chartTheme = theme === 'dark'
    ? { grid: '#27272a', tick: '#a1a1aa', tooltipBg: '#18181b', tooltipBorder: '#3f3f46', cursor: 'rgba(255,255,255,0.06)' }
    : { grid: '#f4f4f5', tick: '#71717a', tooltipBg: '#ffffff', tooltipBorder: '#e4e4e7', cursor: 'rgba(0,0,0,0.04)' }

  const companyStats = new Map<
    string,
    {
      company: string
      applied: number
      interview: number
      offered: number
      rejected: number
    }
  >()

  applications.forEach((app) => {
    const existing = companyStats.get(app.company) ?? {
      company: app.company,
      applied: 0,
      interview: 0,
      offered: 0,
      rejected: 0,
    }

    existing.applied += 1
    if (app.status === 'interview') existing.interview += 1
    if (app.status === 'offered') existing.offered += 1
    if (app.status === 'rejected') existing.rejected += 1

    companyStats.set(app.company, existing)
  })

  const data = Array.from(companyStats.values())
    .sort((a, b) => b.applied - a.applied)
    .slice(0, 8)

  if (data.length === 0) {
    return (
      <div className="rounded-[14px] border border-zinc-200/80 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-100">
          Applications by company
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
            Where you applied
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900 dark:text-zinc-100">
            Top companies
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <LegendDot color={STATUS_COLOR.applied} label="Applied" />
          <LegendDot color={STATUS_COLOR.interview} label="Interview" />
          <LegendDot color={STATUS_COLOR.offered} label="Offered" />
          <LegendDot color={STATUS_COLOR.rejected} label="Rejected" />
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <ResponsiveContainer width="100%" height={260} minHeight={260}>
          <BarChart
            data={data}
            margin={{ top: 15, right: 10, left: -20, bottom: 45 }}
            barCategoryGap="18%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
            <XAxis
              dataKey="company"
              angle={-35}
              textAnchor="end"
              height={55}
              tick={{ fontSize: 10, fill: chartTheme.tick }}
              axisLine={false}
              tickLine={false}
              interval={0}
              tickFormatter={(val: string) =>
                val.length > 9 ? `${val.slice(0, 8)}…` : val
              }
            />
            <YAxis
              tick={{ fontSize: 11, fill: chartTheme.tick }}
              axisLine={false}
              tickLine={false}
              width={34}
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
              cursor={{ fill: chartTheme.cursor }}
            />
            <Bar dataKey="applied" stackId="a" radius={[0, 0, 0, 0]}>
              {data.map((_entry, idx) => (
                <Cell key={`a-${idx}`} fill={STATUS_COLOR.applied} />
              ))}
            </Bar>
            <Bar dataKey="interview" stackId="a" radius={[0, 0, 0, 0]}>
              {data.map((_entry, idx) => (
                <Cell key={`b-${idx}`} fill={STATUS_COLOR.interview} />
              ))}
            </Bar>
            <Bar dataKey="offered" stackId="a" radius={[0, 0, 0, 0]}>
              {data.map((_entry, idx) => (
                <Cell key={`c-${idx}`} fill={STATUS_COLOR.offered} />
              ))}
            </Bar>
            <Bar dataKey="rejected" stackId="a" radius={[4, 4, 0, 0]}>
              {data.map((_entry, idx) => (
                <Cell key={`d-${idx}`} fill={STATUS_COLOR.rejected} />
              ))}
            </Bar>
            <Legend wrapperStyle={{ display: 'none' }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-50 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
      <span
        className="size-2 rounded-full"
        style={{ background: color }}
        aria-hidden
      />
      {label}
    </span>
  )
}
