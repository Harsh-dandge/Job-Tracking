import { Pencil, Trash2, Building2 } from 'lucide-react'
import { useState } from 'react'
import type { Application, ApplicationStatus } from '../types'
import { STATUS_OPTIONS } from '../types'
import { StatusBadge } from './StatusBadge'

interface ApplicationsTableProps {
  applications: Application[]
  variant: 'compact' | 'full'
  onStatusChange?: (id: string, status: ApplicationStatus) => void
  onEdit?: (application: Application) => void
  onDelete?: (id: string) => void
  onSelect?: (application: Application) => void
}

function formatAppliedDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return value
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function companyInitials(company: string): string {
  const trimmed = company.trim()
  if (!trimmed) return '?'
  return trimmed
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2) || '?'
}

const COMPANY_PALETTE = [
  'from-blue-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
  'from-violet-500 to-purple-500',
  'from-cyan-500 to-sky-500',
  'from-fuchsia-500 to-pink-500',
  'from-lime-500 to-green-500',
]

function colorFor(company: string): string {
  let hash = 0
  for (let i = 0; i < company.length; i += 1) {
    hash = (hash << 5) - hash + company.charCodeAt(i)
    hash |= 0
  }
  return COMPANY_PALETTE[Math.abs(hash) % COMPANY_PALETTE.length]
}

export function ApplicationsTable({
  applications,
  variant,
  onStatusChange,
  onEdit,
  onDelete,
  onSelect,
}: ApplicationsTableProps) {
  const [pendingDelete, setPendingDelete] = useState<Application | null>(null)
  const compact = variant === 'compact'

  return (
    <>
      <div className="overflow-hidden rounded-[14px] border border-zinc-200/80 bg-white dark:bg-zinc-900 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-gradient-to-r from-zinc-50/70 to-zinc-50/30 dark:from-zinc-800/50 dark:to-zinc-800/20 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">{compact ? 'Role' : 'Job title'}</th>
                  <th className="px-4 py-3">Applied</th>
                  {!compact && (
                    <>
                      <th className="px-4 py-3">Email used</th>
                      <th className="px-4 py-3">Resume tag</th>
                      <th className="px-4 py-3">Referral</th>
                    </>
                  )}
                  <th className="px-4 py-3">Status</th>
                  {!compact && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr
                    key={app.id}
                    className="group cursor-pointer border-b border-zinc-50 dark:border-zinc-800/60 transition-colors last:border-b-0 hover:bg-blue-50/40 dark:hover:bg-blue-950/20"
                    onClick={() => onSelect?.(app)}
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-semibold text-white shadow-sm ${colorFor(app.company)}`}
                          aria-hidden
                        >
                          {companyInitials(app.company)}
                        </span>
                        <span className="truncate">{app.company}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                      <div className="flex items-center gap-2">
                        <Building2 size={12} className="text-zinc-300" aria-hidden />
                        <span className="truncate">{app.jobTitle}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-600">
                      {formatAppliedDate(app.appliedDate)}
                    </td>
                    {!compact && (
                      <>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{app.emailUsed}</td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{app.resumeTag}</td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                          {app.hasReferral ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                              <span className="size-1.5 rounded-full bg-emerald-500" />
                              Yes{app.referrerName ? ` · ${app.referrerName}` : ''}
                            </span>
                          ) : (
                            <span className="text-zinc-400">No</span>
                          )}
                        </td>
                      </>
                    )}
                    <td className="px-4 py-3">
                      {onStatusChange ? (
                        <select
                          aria-label={`Status for ${app.company} ${app.jobTitle}`}
                          value={app.status}
                          onChange={(event) =>
                            onStatusChange(app.id, event.target.value as ApplicationStatus)
                          }
                          className="rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-sm text-zinc-800 dark:text-zinc-200 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge status={app.status} />
                      )}
                    </td>
                    {!compact && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              onEdit?.(app)
                            }}
                            className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/30 dark:hover:text-blue-300"
                            aria-label={`Edit ${app.company} ${app.jobTitle}`}
                          >
                            <Pencil size={15} strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              setPendingDelete(app)
                            }}
                            className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/30 dark:hover:text-rose-300"
                            aria-label={`Delete ${app.company} ${app.jobTitle}`}
                          >
                            <Trash2 size={15} strokeWidth={1.75} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800 md:hidden">
          {applications.map((app) => (
            <div
              key={app.id}
              className="cursor-pointer p-4 transition-colors hover:bg-blue-50/40 dark:hover:bg-blue-950/20 active:bg-blue-50/60 dark:active:bg-blue-950/30"
              onClick={() => onSelect?.(app)}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[11px] font-semibold text-white shadow-sm ${colorFor(app.company)}`}
                  aria-hidden
                >
                  {companyInitials(app.company)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {app.company}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-zinc-600 dark:text-zinc-400">
                        <Building2 size={11} className="shrink-0 text-zinc-300 dark:text-zinc-600" />
                        <span className="truncate">{app.jobTitle}</span>
                      </p>
                    </div>
                    {onStatusChange ? (
                      <select
                        aria-label={`Status for ${app.company} ${app.jobTitle}`}
                        value={app.status}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => {
                          event.stopPropagation()
                          onStatusChange(app.id, event.target.value as ApplicationStatus)
                        }}
                        className="shrink-0 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-1.5 py-1 text-xs text-zinc-800 dark:text-zinc-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <StatusBadge status={app.status} />
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500">
                    <span>{formatAppliedDate(app.appliedDate)}</span>
                    {!compact && (
                      <>
                        <span className="truncate">{app.emailUsed}</span>
                        <span className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-zinc-600 dark:text-zinc-400">
                          {app.resumeTag}
                        </span>
                        {app.hasReferral && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            Referral
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {!compact && (
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onEdit?.(app)
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 shadow-2xs transition-colors hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/30 dark:hover:text-blue-300 active:bg-blue-100"
                        aria-label={`Edit ${app.company} ${app.jobTitle}`}
                      >
                        <Pencil size={13} strokeWidth={1.75} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setPendingDelete(app)
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 shadow-2xs transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/30 dark:hover:text-rose-300 active:bg-rose-100"
                        aria-label={`Delete ${app.company} ${app.jobTitle}`}
                      >
                        <Trash2 size={13} strokeWidth={1.75} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/40 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="w-full max-w-sm rounded-t-[14px] border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xl animate-fade-up sm:rounded-[14px] sm:border">
            <h2 id="delete-title" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Delete application?
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              This will remove {pendingDelete.jobTitle} at {pendingDelete.company}.
              This cannot be undone.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete?.(pendingDelete.id)
                  setPendingDelete(null)
                }}
                className="rounded-lg bg-gradient-to-r from-rose-600 to-red-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-transform hover:scale-[1.02]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
