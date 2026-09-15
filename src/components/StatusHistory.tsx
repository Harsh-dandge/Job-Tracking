import { Clock, Plus } from 'lucide-react'
import { useState } from 'react'
import type { StatusHistoryEntry } from '../types'
import { STATUS_OPTIONS, type ApplicationStatus } from '../types'
import { formatDistanceToNow } from 'date-fns'

interface StatusHistoryProps {
  applicationId: string
  history: StatusHistoryEntry[]
  onUpdateStatus: (status: ApplicationStatus, note?: string) => Promise<void>
  isLoading?: boolean
}

export function StatusHistory({
  applicationId,
  history,
  onUpdateStatus,
  isLoading = false,
}: StatusHistoryProps) {
  const [showForm, setShowForm] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>(
    history[0]?.status || 'applied',
  )
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const sorted = [...history].sort(
    (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStatus) return

    setIsSubmitting(true)
    try {
      await onUpdateStatus(selectedStatus, note)
      setSelectedStatus(history[0]?.status || 'applied')
      setNote('')
      setShowForm(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
          <Clock size={16} className="text-blue-600 dark:text-blue-400" />
          Status history
        </h3>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-md bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40"
        >
          <Plus size={14} className="mb-0.5 mr-1 inline" />
          Add status
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-4"
        >
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              New status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as ApplicationStatus)}
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Note (optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Phone screen passed, scheduled for 2026-09-03"
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {sorted.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No status history yet</p>
        ) : (
          sorted.map((entry, idx) => (
            <div
              key={`${applicationId}-${entry.changedAt}-${idx}`}
              className="flex items-start gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 p-3"
            >
              <div className="mt-1 h-2 w-2 rounded-full bg-blue-600" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {STATUS_OPTIONS.find((o) => o.value === entry.status)?.label ||
                        entry.status}
                    </p>
                    {entry.note && (
                      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{entry.note}</p>
                    )}
                  </div>
                  <span className="whitespace-nowrap text-xs text-zinc-500 dark:text-zinc-400">
                    {formatDistanceToNow(new Date(entry.changedAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
