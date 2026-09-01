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

interface ResumePerformanceChartProps {
  applications: Application[]
}

export function ResumePerformanceChart({
  applications,
}: ResumePerformanceChartProps) {
  // Group by resume tag and calculate stats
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
    const existing = resumeStats.get(app.resumeTag) || {
      tag: app.resumeTag,
      used: 0,
      interviews: 0,
      offers: 0,
      interviewRate: 0,
      offerRate: 0,
    }

    existing.used++
    if (app.status === 'interview') existing.interviews++
    if (app.status === 'offered') existing.offers++

    existing.interviewRate = (existing.interviews / existing.used) * 100
    existing.offerRate = (existing.offers / existing.used) * 100

    resumeStats.set(app.resumeTag, existing)
  })

  const data = Array.from(resumeStats.values()).sort((a, b) => b.used - a.used)

  if (data.length === 0) {
    return (
      <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
        <h3 className="mb-4 text-base font-medium text-zinc-900">
          Resume performance
        </h3>
        <p className="text-sm text-zinc-500">No data yet</p>
      </div>
    )
  }

  return (
    <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
      <h3 className="mb-4 text-base font-medium text-zinc-900">
        Resume performance
      </h3>

      <div className="space-y-6">
        {/* Resume stats cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((stat, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-zinc-200 bg-zinc-50 p-4"
            >
              <p className="text-sm font-medium text-zinc-900">{stat.tag}</p>
              <div className="mt-3 grid gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-600">Used</span>
                  <span className="font-semibold text-zinc-900">{stat.used}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-600">Interviews</span>
                  <span className="font-semibold text-purple-600">
                    {stat.interviews} ({stat.interviewRate.toFixed(0)}%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-600">Offers</span>
                  <span className="font-semibold text-green-600">
                    {stat.offers} ({stat.offerRate.toFixed(0)}%)
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison chart */}
        <div className="border-t border-zinc-200 pt-4">
          <h4 className="mb-3 text-sm font-medium text-zinc-700">
            Interview rate comparison
          </h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis
                dataKey="tag"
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
                formatter={(value) => [`${(value as number).toFixed(1)}%`, '']}
              />
              <Legend />
              <Bar dataKey="interviewRate" fill="#8b5cf6" name="Interview Rate" />
              <Bar dataKey="offerRate" fill="#10b981" name="Offer Rate" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
