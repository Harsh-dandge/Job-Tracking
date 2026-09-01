import type { Application } from '../types'

interface StatusFlowChartProps {
  applications: Application[]
}

export function StatusFlowChart({ applications }: StatusFlowChartProps) {
  const applied = applications.filter((a) => a.status === 'applied').length
  const interview = applications.filter((a) => a.status === 'interview').length
  const offered = applications.filter((a) => a.status === 'offered').length
  const rejected = applications.filter((a) => a.status === 'rejected').length

  const total = applications.length
  const appliedPercent = total > 0 ? (applied / total) * 100 : 0
  const interviewPercent = total > 0 ? (interview / total) * 100 : 0
  const offeredPercent = total > 0 ? (offered / total) * 100 : 0
  const rejectedPercent = total > 0 ? (rejected / total) * 100 : 0

  return (
    <div className="rounded-[12px] border border-zinc-200 bg-white p-6">
      <h3 className="mb-6 text-base font-medium text-zinc-900">Application Flow</h3>

      <div className="space-y-6">
        {/* Flow diagram */}
        <div className="flex items-end gap-3 overflow-x-auto pb-2">
          {/* Applied */}
          <div className="flex flex-col items-center gap-2">
            <div className="h-32 w-20 rounded-lg border-2 border-blue-300 bg-blue-50 p-3 text-center flex flex-col justify-center">
              <p className="text-2xl font-bold text-blue-600">{applied}</p>
              <p className="text-xs text-blue-600 font-medium">Applied</p>
            </div>
            <p className="text-xs text-zinc-600 font-medium">{appliedPercent.toFixed(0)}%</p>
          </div>

          <div className="pb-16">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              className="text-blue-300"
            >
              <path
                d="M 8 20 Q 20 15, 32 20"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                markerEnd="url(#arrowhead)"
              />
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3, 0 6"
                    fill="currentColor"
                  />
                </marker>
              </defs>
            </svg>
          </div>

          {/* Interview */}
          <div className="flex flex-col items-center gap-2">
            <div className="h-32 w-20 rounded-lg border-2 border-purple-300 bg-purple-50 p-3 text-center flex flex-col justify-center">
              <p className="text-2xl font-bold text-purple-600">{interview}</p>
              <p className="text-xs text-purple-600 font-medium">Interview</p>
            </div>
            <p className="text-xs text-zinc-600 font-medium">{interviewPercent.toFixed(0)}%</p>
          </div>

          <div className="pb-16 flex gap-1">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              className="text-green-300"
            >
              <path
                d="M 8 20 Q 20 15, 32 20"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                markerEnd="url(#arrowhead-accept)"
              />
              <defs>
                <marker
                  id="arrowhead-accept"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3, 0 6"
                    fill="currentColor"
                  />
                </marker>
              </defs>
            </svg>
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              className="text-red-300"
            >
              <path
                d="M 8 20 Q 20 25, 32 20"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                markerEnd="url(#arrowhead-reject)"
              />
              <defs>
                <marker
                  id="arrowhead-reject"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3, 0 6"
                    fill="currentColor"
                  />
                </marker>
              </defs>
            </svg>
          </div>

          {/* Outcome */}
          <div className="flex gap-3">
            {/* Offered */}
            <div className="flex flex-col items-center gap-2">
              <div className="h-32 w-20 rounded-lg border-2 border-green-300 bg-green-50 p-3 text-center flex flex-col justify-center">
                <p className="text-2xl font-bold text-green-600">{offered}</p>
                <p className="text-xs text-green-600 font-medium">Offered</p>
              </div>
              <p className="text-xs text-zinc-600 font-medium">{offeredPercent.toFixed(0)}%</p>
            </div>

            {/* Rejected */}
            <div className="flex flex-col items-center gap-2">
              <div className="h-32 w-20 rounded-lg border-2 border-red-300 bg-red-50 p-3 text-center flex flex-col justify-center">
                <p className="text-2xl font-bold text-red-600">{rejected}</p>
                <p className="text-xs text-red-600 font-medium">Rejected</p>
              </div>
              <p className="text-xs text-zinc-600 font-medium">{rejectedPercent.toFixed(0)}%</p>
            </div>
          </div>
        </div>

        {/* Summary stats */}
        <div className="border-t border-zinc-200 pt-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-zinc-600">Success rate</p>
              <p className="mt-1 text-lg font-bold text-green-600">
                {total > 0 ? ((offered / total) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-600">Interview rate</p>
              <p className="mt-1 text-lg font-bold text-purple-600">
                {total > 0 ? ((interview / total) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-600">Conversion rate</p>
              <p className="mt-1 text-lg font-bold text-blue-600">
                {interview > 0
                  ? ((offered / interview) * 100).toFixed(1)
                  : 0}
                %
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
