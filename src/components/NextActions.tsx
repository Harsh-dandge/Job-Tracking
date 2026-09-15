import { AlertCircle, Plus, Trash2, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import type { NextActionEntry } from '../types'
import { NEXT_ACTION_TYPES } from '../types'
import { formatDistanceToNow, isPast, parseISO } from 'date-fns'

interface NextActionsProps {
  applicationId: string
  actions: NextActionEntry[]
  onAddAction: (action: Omit<NextActionEntry, 'applicationId' | 'id'>) => Promise<void>
  onUpdateAction: (actionId: string, updates: Partial<NextActionEntry>) => Promise<void>
  onDeleteAction: (actionId: string) => Promise<void>
  isLoading?: boolean
}

export function NextActions({
  applicationId,
  actions,
  onAddAction,
  onUpdateAction,
  onDeleteAction,
  isLoading = false,
}: NextActionsProps) {
  const [showForm, setShowForm] = useState(false)
  const [actionType, setActionType] = useState<string>('follow-up')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dueDate) return

    setIsSubmitting(true)
    try {
      await onAddAction({
        actionType: actionType as 'follow-up' | 'interview-prep' | 'other',
        description: description || undefined,
        dueDate,
        completed: false,
      })
      setActionType('follow-up')
      setDescription('')
      setDueDate('')
      setShowForm(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggle = async (action: NextActionEntry) => {
    if (!action.id) return
    setIsSubmitting(true)
    try {
      await onUpdateAction(action.id, {
        completed: !action.completed,
        completedDate: !action.completed ? new Date().toISOString() : undefined,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (actionId: string) => {
    setIsSubmitting(true)
    try {
      await onDeleteAction(actionId)
      setPendingDelete(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const sorted = [...actions].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  )

  const upcoming = sorted.filter((a) => !a.completed)
  const completed = sorted.filter((a) => a.completed)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
          ✓ Next actions
        </h3>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-md bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40"
        >
          <Plus size={14} className="mb-0.5 mr-1 inline" />
          Add action
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-4"
        >
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Action type
            </label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
            >
              {NEXT_ACTION_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Send follow-up email about timeline"
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Due date <span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
              required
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
              disabled={isSubmitting || isLoading || !dueDate}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Add action'}
            </button>
          </div>
        </form>
      )}

      {/* Upcoming actions */}
      {upcoming.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">Upcoming</p>
          {upcoming.map((action, index) => {
            const isOverdue = isPast(parseISO(action.dueDate))
            const actionKey = action.id ?? `legacy-${applicationId}-${action.dueDate}-${index}`
            return (
              <div
                key={actionKey}
                className={`rounded-lg border p-3 ${
                  isOverdue
                    ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggle(action)}
                      disabled={isSubmitting || isLoading}
                      className={`mt-1 p-0 ${
                        isOverdue
                          ? 'text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300'
                          : 'text-zinc-400 hover:text-blue-600 dark:text-zinc-500 dark:hover:text-blue-400'
                      } disabled:opacity-50`}
                    >
                      <CheckCircle2 size={18} strokeWidth={1.5} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2">
                        {isOverdue && (
                          <AlertCircle size={14} className="mt-0.5 flex-shrink-0 text-red-600 dark:text-red-400" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {NEXT_ACTION_TYPES.find(
                              (t) => t.value === action.actionType,
                            )?.label || action.actionType}
                          </p>
                          {action.description && (
                            <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                              {action.description}
                            </p>
                          )}
                          <p
                            className={`mt-1 text-xs ${
                              isOverdue
                                ? 'font-medium text-red-600 dark:text-red-400'
                                : 'text-zinc-500 dark:text-zinc-400'
                            }`}
                          >
                            Due{' '}
                            {formatDistanceToNow(parseISO(action.dueDate), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => action.id && setPendingDelete(action.id)}
                    className="rounded-md p-1 text-zinc-400 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600"
                    disabled={!action.id}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {action.id && pendingDelete === action.id && (
                  <div className="mt-2 flex justify-end gap-2 border-t border-current border-opacity-20 pt-2">
                    <button
                      type="button"
                      onClick={() => setPendingDelete(null)}
                      className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => action.id && handleDelete(action.id)}
                      disabled={isSubmitting || !action.id}
                      className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                      {isSubmitting ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Completed actions */}
      {completed.length > 0 && (
        <div className="space-y-2 opacity-60">
          <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">Completed</p>
          {completed.slice(0, 3).map((action, index) => (
            <div
              key={action.id ?? `legacy-${applicationId}-done-${index}`}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-1 text-green-600 dark:text-green-400" />
                  <div>
                    <p className="line-through text-sm text-zinc-600 dark:text-zinc-400">
                      {NEXT_ACTION_TYPES.find(
                        (t) => t.value === action.actionType,
                      )?.label || action.actionType}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {actions.length === 0 && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No actions yet</p>
      )}
    </div>
  )
}
