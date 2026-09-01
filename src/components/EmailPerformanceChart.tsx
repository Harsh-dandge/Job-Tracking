import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { Application } from '../types'

interface EmailPerformanceChartProps {
  applications: Application[]
}

export function EmailPerformanceChart({
  applications,
}: EmailPerformanceChartProps) {
  // Group by email and calculate stats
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
    const existing = emailStats.get(app.emailUsed) || {
      email: app.emailUsed,
      applied: 0,
      interviews: 0,
      offers: 0,
      interviewRate: 0,
      offerRate: 0,
    }

    existing.applied++
    if (app.status === 'interview') existing.interviews++
    if (app.status === 'offered') existing.offers++

    existing.interviewRate = (existing.interviews / existing.applied) * 100
    existing.offerRate = (existing.offers / existing.applied) * 100

    emailStats.set(app.emailUsed, existing)
  })

  const data = Array.from(emailStats.values()).sort((a, b) => b.applied - a.applied)

  if (data.length === 0) {
    return (
      <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
        <h3 className="mb-4 text-base font-medium text-zinc-900">
          Performance by email
        </h3>
        <p className="text-sm text-zinc-500">No data yet</p>
      </div>
    )
  }

  return (
    <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
      <h3 className="mb-4 text-base font-medium text-zinc-900">
        Performance by email
      </h3>

      <div className="space-y-6">
        {/* Email performance table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-medium uppercase text-zinc-600">
                <th className="px-3 py-2 text-left">Email</th>
                <th className="px-3 py-2 text-right">Applied</th>
                <th className="px-3 py-2 text-right">Interviews</th>
                <th className="px-3 py-2 text-right">Interview Rate</th>
                <th className="px-3 py-2 text-right">Offers</th>
                <th className="px-3 py-2 text-right">Offer Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.map((stat, idx) => (
                <tr
                  key={idx}
                  className="border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50"
                >
                  <td className="px-3 py-3 font-medium text-zinc-900">
                    {stat.email}
                  </td>
                  <td className="px-3 py-3 text-right text-zinc-600">
                    {stat.applied}
                  </td>
                  <td className="px-3 py-3 text-right text-zinc-600">
                    {stat.interviews}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                      {stat.interviewRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right text-zinc-600">
                    {stat.offers}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="inline-block rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                      {stat.offerRate.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Comparison bar chart */}
        <div className="border-t border-zinc-200 pt-4">
          <h4 className="mb-3 text-sm font-medium text-zinc-700">
            Interview rate by email
          </h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis
                dataKey="email"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 11 }}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e4e4e7',
                  borderRadius: '8px',
                }}
                formatter={(value) => `${(value as number).toFixed(1)}%`}
              />
              <Bar dataKey="interviewRate" fill="#8b5cf6" name="Interview Rate" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
