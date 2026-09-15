import type { Application } from '../types'

interface StatusFlowChartProps {
  applications: Application[]
}

interface Node {
  key: string
  label: string
  count: number
  color: string
  bg: string
  ring: string
}

const NODES: { key: string; label: string; color: string; bg: string; ring: string }[] = [
  {
    key: 'applied',
    label: 'Applied',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    ring: 'ring-blue-200',
  },
  {
    key: 'interview',
    label: 'Interview',
    color: 'text-amber-800',
    bg: 'bg-amber-50',
    ring: 'ring-amber-200',
  },
  {
    key: 'offered',
    label: 'Offered',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    ring: 'ring-emerald-200',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    ring: 'ring-rose-200',
  },
  {
    key: 'withdrawn',
    label: 'Withdrawn',
    color: 'text-zinc-600',
    bg: 'bg-zinc-100',
    ring: 'ring-zinc-200',
  },
]

export function StatusFlowChart({ applications }: StatusFlowChartProps) {
  const counts = applications.reduce<Record<string, number>>((acc, app) => {
    acc[app.status] = (acc[app.status] ?? 0) + 1
    return acc
  }, {})

  const total = applications.length || 1

  const nodes: Node[] = NODES.map((node) => ({
    ...node,
    count: counts[node.key] ?? 0,
  }))

  const maxCount = Math.max(...nodes.map((n) => n.count), 1)

  const successRate = ((counts.offered ?? 0) / total) * 100
  const interviewRate = ((counts.interview ?? 0) / total) * 100
  const conversionRate = counts.interview
    ? ((counts.offered ?? 0) / counts.interview) * 100
    : 0
  const rejectionRate = ((counts.rejected ?? 0) / total) * 100

  return (
    <div className="relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Pipeline funnel
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900 sm:text-lg">
            Application flow
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          <span className="size-1.5 rounded-full bg-blue-500 animate-pulse-soft" />
          Live funnel
        </div>
      </div>

      <div className="scroll-container-touch relative w-full overflow-x-auto pb-3 pt-1">
        <div className="flex min-w-[460px] items-stretch justify-between gap-2 px-1 sm:min-w-0 sm:grid sm:grid-cols-5 sm:gap-3 md:gap-5">
          {nodes.map((node, index) => {
            const pct = ((node.count / total) * 100).toFixed(0)
            const heightPct = Math.max(
              (node.count / maxCount) * 100,
              node.count > 0 ? 18 : 8,
            )
            return (
              <div key={node.key} className="flex flex-1 flex-col items-center min-w-[76px] sm:min-w-0">
                <div className="flex h-32 w-full items-end justify-center sm:h-44">
                  <div
                    className={`relative w-full max-w-[100px] overflow-hidden rounded-xl ${node.bg} px-1.5 py-2 ring-1 ring-inset sm:px-3 sm:py-3 ${node.ring} transition-all duration-700 ease-out`}
                    style={{ height: `${heightPct}%`, minHeight: 48 }}
                    title={`${node.label}: ${node.count}`}
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-white/80 to-transparent" />
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <p className={`text-lg font-semibold sm:text-2xl ${node.color}`}>
                        {node.count}
                      </p>
                      <p
                        className={`text-[10px] font-medium sm:text-[11px] ${node.color} truncate max-w-full`}
                      >
                        {node.label}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-center gap-1 text-[11px] text-zinc-500 sm:text-xs">
                  <span>{pct}%</span>
                  {index < nodes.length - 1 && (
                    <svg
                      width="12"
                      height="10"
                      viewBox="0 0 14 10"
                      fill="none"
                      className="shrink-0 text-zinc-300 ml-1"
                      aria-hidden
                    >
                      <path
                        d="M1 5h12m0 0L9 1m4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-zinc-100 pt-4 sm:mt-6 sm:grid-cols-4 sm:gap-3 sm:pt-5">
        <Metric
          label="Success rate"
          value={`${successRate.toFixed(1)}%`}
          tone="emerald"
        />
        <Metric
          label="Interview rate"
          value={`${interviewRate.toFixed(1)}%`}
          tone="amber"
        />
        <Metric
          label="Conversion rate"
          value={`${conversionRate.toFixed(1)}%`}
          tone="blue"
          hint="Offer / Interview"
        />
        <Metric
          label="Rejection rate"
          value={`${rejectionRate.toFixed(1)}%`}
          tone="rose"
        />
      </div>
    </div>
  )
}

function Metric({
  label,
  value,
  tone,
  hint,
}: {
  label: string
  value: string
  tone: 'emerald' | 'amber' | 'blue' | 'rose'
  hint?: string
}) {
  const tones: Record<typeof tone, string> = {
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    blue: 'text-blue-700',
    rose: 'text-rose-700',
  }
  return (
    <div className="rounded-xl bg-zinc-50/80 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-zinc-400">{hint}</p>}
    </div>
  )
}
