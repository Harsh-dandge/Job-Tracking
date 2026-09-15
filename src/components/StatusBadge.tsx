import { Clock, Users, Trophy, XCircle, MinusCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ApplicationStatus } from '../types'
import { STATUS_OPTIONS } from '../types'

const STYLES: Record<
  ApplicationStatus,
  { container: string; dot: string; icon: string }
> = {
  applied: {
    container: 'bg-blue-50/80 text-blue-700 ring-blue-200/70 dark:bg-blue-900/20 dark:text-blue-200 dark:ring-blue-500/30',
    dot: 'bg-blue-500',
    icon: 'text-blue-600 dark:text-blue-400',
  },
  interview: {
    container: 'bg-amber-50/80 text-amber-800 ring-amber-200/70 dark:bg-amber-900/20 dark:text-amber-200 dark:ring-amber-500/30',
    dot: 'bg-amber-500',
    icon: 'text-amber-600 dark:text-amber-400',
  },
  offered: {
    container: 'bg-emerald-50/80 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-900/20 dark:text-emerald-200 dark:ring-emerald-500/30',
    dot: 'bg-emerald-500',
    icon: 'text-emerald-600 dark:text-emerald-400',
  },
  rejected: {
    container: 'bg-rose-50/80 text-rose-700 ring-rose-200/70 dark:bg-rose-900/20 dark:text-rose-200 dark:ring-rose-500/30',
    dot: 'bg-rose-500',
    icon: 'text-rose-600 dark:text-rose-400',
  },
  withdrawn: {
    container: 'bg-zinc-100 text-zinc-600 ring-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-600/70',
    dot: 'bg-zinc-400 dark:bg-zinc-500',
    icon: 'text-zinc-500 dark:text-zinc-400',
  },
}

const ICONS: Record<ApplicationStatus, LucideIcon> = {
  applied: Clock,
  interview: Users,
  offered: Trophy,
  rejected: XCircle,
  withdrawn: MinusCircle,
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const label = STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
  const style = STYLES[status]
  const Icon = ICONS[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.container}`}
    >
      <span className={`size-1.5 rounded-full ${style.dot} animate-pulse-soft`} aria-hidden />
      <Icon size={11} strokeWidth={2.25} className={style.icon} />
      {label}
    </span>
  )
}
