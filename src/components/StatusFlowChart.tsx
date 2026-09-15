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
    color: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    ring: 'ring-blue-200 dark:ring-blue-900/50',
  },
  {
    key: 'interview',
    label: 'Interview',
    color: 'text-amber-800 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    ring: 'ring-amber-200 dark:ring-amber-900/50',
  },
  {
    key: 'offered',
    label: 'Offered',
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    ring: 'ring-emerald-200 dark:ring-emerald-900/50',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    color: 'text-rose-700 dark:text-rose-300',
    bg: 'bg-rose-50 dark:bg-rose-950/20',
    ring: 'ring-rose-200 dark:ring-rose-900/50',
  },
  {
    key: 'withdrawn',
    label: 'Withdrawn',
    color: 'text-zinc-600 dark:text-zinc-300',
    bg: 'bg-zinc-100 dark:bg-zinc-800/60',
    ring: 'ring-zinc-200 dark:ring-zinc-700/50',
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
    <div className="relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Pipeline funnel
          </p>
          <h3 className="mt-1 text-base font-medium text-zinc-900 sm:text-lg dark:text-zinc-100">
            Application flow
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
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
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-white/80 dark:from-zinc-800/60 to-transparent" />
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
                <div className="mt-2 flex items-center justify-center gap-1 text-[11px] text-zinc-500 sm:text-xs dark:text-zinc-400">
                  <span>{pct}%</span>
                  {index < nodes.length - 1 && (
                    <svg
                      width="12"
                      height="10"
                      viewBox="0 0 14 10"
                      fill="none"
                      className="shrink-0 text-zinc-300 dark:text-zinc-500 ml-1"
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

      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-zinc-100 dark:border-zinc-800 pt-4 sm:mt-6 sm:grid-cols-4 sm:gap-3 sm:pt-5">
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
    emerald: 'text-emerald-700 dark:text-emerald-300',
    amber: 'text-amber-700 dark:text-amber-300',
    blue: 'text-blue-700 dark:text-blue-300',
    rose: 'text-rose-700 dark:text-rose-300',
  }
  return (
    <div className="rounded-xl bg-zinc-50/80 dark:bg-zinc-800/60 p-3">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-zinc-400 dark:text-zinc-300">{hint}</p>}
    </div>
  )
}
