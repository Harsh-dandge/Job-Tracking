import { Pencil, Trash2 } from 'lucide-react'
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
      <div className="overflow-x-auto rounded-[12px] border border-zinc-200 bg-white">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500">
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
                className="cursor-pointer border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50"
                onClick={() => onSelect?.(app)}
              >
                <td className="px-4 py-3 font-medium text-zinc-900">{app.company}</td>
                <td className="px-4 py-3 text-zinc-700">{app.jobTitle}</td>
                <td className="whitespace-nowrap px-4 py-3 text-zinc-600">
                  {formatAppliedDate(app.appliedDate)}
                </td>
                {!compact && (
                  <>
                    <td className="px-4 py-3 text-zinc-600">{app.emailUsed}</td>
                    <td className="px-4 py-3 text-zinc-600">{app.resumeTag}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {app.hasReferral
                        ? `Yes${app.referrerName ? ` · ${app.referrerName}` : ''}`
                        : 'No'}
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
                      className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm text-zinc-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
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
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onEdit?.(app)
                        }}
                        className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                        aria-label={`Edit ${app.company} ${app.jobTitle}`}
                      >
                        <Pencil size={16} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setPendingDelete(app)
                        }}
                        className="rounded-md p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-700"
                        aria-label={`Delete ${app.company} ${app.jobTitle}`}
                      >
                        <Trash2 size={16} strokeWidth={1.75} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/30 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="w-full max-w-sm rounded-[12px] border border-zinc-200 bg-white p-5">
            <h2 id="delete-title" className="text-base font-medium text-zinc-900">
              Delete application?
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              This will remove {pendingDelete.jobTitle} at {pendingDelete.company}. This
              cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete?.(pendingDelete.id)
                  setPendingDelete(null)
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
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
