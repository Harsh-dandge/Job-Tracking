import type { ApplicationStatus } from '../types'
import { STATUS_OPTIONS } from '../types'

const STYLES: Record<ApplicationStatus, string> = {
  applied: 'bg-blue-50 text-blue-700 border-blue-200',
  interview: 'bg-amber-50 text-amber-800 border-amber-200',
  offered: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  withdrawn: 'bg-zinc-100 text-zinc-600 border-zinc-200',
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const label = STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}
    >
      {label}
    </span>
  )
}
