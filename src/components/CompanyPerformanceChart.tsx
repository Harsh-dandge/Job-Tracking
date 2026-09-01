import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { Application } from '../types'

interface CompanyPerformanceChartProps {
  applications: Application[]
}

export function CompanyPerformanceChart({
  applications,
}: CompanyPerformanceChartProps) {
  // Group by company and calculate stats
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
    const existing = companyStats.get(app.company) || {
      company: app.company,
      applied: 0,
      interview: 0,
      offered: 0,
      rejected: 0,
    }

    existing.applied++
    if (app.status === 'interview') existing.interview++
    if (app.status === 'offered') existing.offered++
    if (app.status === 'rejected') existing.rejected++

    companyStats.set(app.company, existing)
  })

  const data = Array.from(companyStats.values())
    .sort((a, b) => b.applied - a.applied)
    .slice(0, 10) // Top 10 companies

  if (data.length === 0) {
    return (
      <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
        <h3 className="mb-4 text-base font-medium text-zinc-900">
          Applications by company
        </h3>
        <p className="text-sm text-zinc-500">No data yet</p>
      </div>
    )
  }

  return (
    <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
      <h3 className="mb-4 text-base font-medium text-zinc-900">
        Top companies
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis
            dataKey="company"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e4e4e7',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar dataKey="applied" fill="#3b82f6" name="Applied" />
          <Bar dataKey="interview" fill="#8b5cf6" name="Interview" />
          <Bar dataKey="offered" fill="#10b981" name="Offered" />
          <Bar dataKey="rejected" fill="#ef4444" name="Rejected" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
