import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useMemo } from 'react'

interface KpiCardProps {
  label: string
  count: number
  percent: number
  trend?: 'up' | 'down' | 'flat'
  trendValue?: string
  sparkline?: number[]
  icon: LucideIcon
  accent: 'blue' | 'purple' | 'emerald' | 'amber' | 'rose'
  subtitle?: string
}

const ACCENTS: Record<
  KpiCardProps['accent'],
  { bg: string; ring: string; ringDark: string; text: string; iconBg: string; iconText: string; stroke: string; fill: string }
> = {
  blue: {
    bg: 'from-blue-500/10 via-blue-400/5 to-transparent',
    ring: 'ring-blue-100',
    ringDark: 'dark:ring-blue-900/40',
    text: 'text-blue-700 dark:text-blue-500',
    iconBg: 'bg-blue-100 dark:bg-blue-900/40',
    iconText: 'text-blue-600 dark:text-blue-400',
    stroke: '#2563eb',
    fill: 'rgba(59,130,246,0.15)',
  },
  purple: {
    bg: 'from-violet-500/10 via-violet-400/5 to-transparent',
    ring: 'ring-violet-100',
    ringDark: 'dark:ring-violet-900/40',
    text: 'text-violet-700 dark:text-violet-500',
    iconBg: 'bg-violet-100 dark:bg-violet-900/40',
    iconText: 'text-violet-600 dark:text-violet-400',
    stroke: '#7c3aed',
    fill: 'rgba(139,92,246,0.15)',
  },
  emerald: {
    bg: 'from-emerald-500/10 via-emerald-400/5 to-transparent',
    ring: 'ring-emerald-100',
    ringDark: 'dark:ring-emerald-900/40',
    text: 'text-emerald-700 dark:text-emerald-500',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    stroke: '#059669',
    fill: 'rgba(16,185,129,0.15)',
  },
  amber: {
    bg: 'from-amber-500/10 via-amber-400/5 to-transparent',
    ring: 'ring-amber-100',
    ringDark: 'dark:ring-amber-900/40',
    text: 'text-amber-700 dark:text-amber-500',
    iconBg: 'bg-amber-100 dark:bg-amber-900/40',
    iconText: 'text-amber-600 dark:text-amber-400',
    stroke: '#d97706',
    fill: 'rgba(245,158,11,0.15)',
  },
  rose: {
    bg: 'from-rose-500/10 via-rose-400/5 to-transparent',
    ring: 'ring-rose-100',
    ringDark: 'dark:ring-rose-900/40',
    text: 'text-rose-700 dark:text-rose-500',
    iconBg: 'bg-rose-100 dark:bg-rose-900/40',
    iconText: 'text-rose-600 dark:text-rose-400',
    stroke: '#e11d48',
    fill: 'rgba(244,63,94,0.15)',
  },
}

function buildPath(values: number[], width: number, height: number): string {
  if (values.length === 0) return ''
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = max - min || 1
  const step = width / Math.max(values.length - 1, 1)
  return values
    .map((value, index) => {
      const x = index * step
      const y = height - ((value - min) / range) * height
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')
}

function buildAreaPath(values: number[], width: number, height: number): string {
  const linePath = buildPath(values, width, height)
  if (!linePath) return ''
  const step = width / Math.max(values.length - 1, 1)
  const lastX = (values.length - 1) * step
  return `${linePath} L ${lastX.toFixed(2)} ${height} L 0 ${height} Z`
}

export function KpiCard({
  label,
  count,
  percent,
  trend = 'flat',
  trendValue,
  sparkline = [],
  icon: Icon,
  accent,
  subtitle,
}: KpiCardProps) {
  const accentStyle = ACCENTS[accent]

  const TrendIcon =
    trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : null

  const trendColor =
    trend === 'up'
      ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20'
      : trend === 'down'
        ? 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-900/20'
        : 'text-zinc-500 bg-zinc-50 dark:text-zinc-400 dark:bg-zinc-800'

  const width = 120
  const height = 36
  const path = useMemo(() => buildPath(sparkline, width, height), [sparkline])
  const area = useMemo(() => buildAreaPath(sparkline, width, height), [sparkline])

  return (
    <div
      className={`kpi-glow relative overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white p-4 ring-1 ring-inset sm:p-5 dark:border-zinc-800 dark:bg-zinc-900 ${accentStyle.ring} ${accentStyle.ringDark} animate-fade-up`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentStyle.bg}`}
        aria-hidden
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 sm:text-xs dark:text-zinc-400">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900 sm:mt-2 sm:text-3xl dark:text-zinc-100">
            {count}
          </p>
          {subtitle ? (
            <p className="mt-0.5 text-[11px] text-zinc-500 sm:mt-1 sm:text-xs dark:text-zinc-400">
              {subtitle}
            </p>
          ) : (
            <p className="mt-0.5 text-[11px] text-zinc-500 sm:mt-1 sm:text-xs dark:text-zinc-400">
              {percent}% of total
            </p>
          )}
        </div>
        <div
          className={`flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-9 ${accentStyle.iconBg}`}
        >
          <Icon size={15} strokeWidth={2} className={accentStyle.iconText} />
        </div>
      </div>

      <div className="relative mt-3 flex items-end justify-between gap-2 sm:mt-4">
        {sparkline.length > 1 ? (
          <div className="min-w-0 flex-1">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-8 w-full max-w-[100px] overflow-visible sm:h-9 sm:max-w-[120px]"
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <linearGradient id={`spark-${accent}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={accentStyle.fill} />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
              </defs>
              <path d={area} fill={`url(#spark-${accent})`} />
              <path
                d={path}
                fill="none"
                stroke={accentStyle.stroke}
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        ) : (
          <div className="h-8 sm:h-9" />
        )}

        {TrendIcon && trendValue ? (
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium sm:text-[11px] ${trendColor}`}
          >
            <TrendIcon size={11} strokeWidth={2.25} />
            {trendValue}
          </span>
        ) : null}
      </div>
    </div>
  )
}
