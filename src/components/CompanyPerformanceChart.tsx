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
      <div className="rounded-[14px] border border-zinc-200/80 bg-white p-4 sm:p-6">
        <h3 className="text-base font-medium text-zinc-900">
          Applications by company
        </h3>
        <p className="mt-2 text-sm text-zinc-500">No data yet</p>
      </div>
    )
  }

  return (
    <div className="rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Where you applied
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900">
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

      <div className="-mx-4 overflow-x-auto sm:mx-0 sm:overflow-visible">
        <div className="min-w-[520px] px-4 sm:min-w-0 sm:px-0">
          <ResponsiveContainer width="100%" height={280} minHeight={280}>
            <BarChart
              data={data}
              margin={{ top: 20, right: 16, left: 0, bottom: 60 }}
              barCategoryGap={20}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
              <XAxis
                dataKey="company"
                angle={-30}
                textAnchor="end"
                height={70}
                tick={{ fontSize: 11, fill: '#71717a' }}
                axisLine={false}
                tickLine={false}
                interval={0}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#71717a' }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e4e4e7',
                  borderRadius: '10px',
                  boxShadow: '0 8px 24px -8px rgba(0,0,0,0.12)',
                  fontSize: '12px',
                }}
                cursor={{ fill: 'rgba(0,0,0,0.04)' }}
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
              <Bar dataKey="rejected" stackId="a" radius={[6, 6, 0, 0]}>
                {data.map((_entry, idx) => (
                  <Cell key={`d-${idx}`} fill={STATUS_COLOR.rejected} />
                ))}
              </Bar>
              <Legend wrapperStyle={{ display: 'none' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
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
