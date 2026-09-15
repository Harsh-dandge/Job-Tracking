import { AlertTriangle, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useApplications } from '../lib/useFirebaseApplications'

export function ResetDataButton() {
  const { clearAllData } = useApplications()
  const [open, setOpen] = useState(false)
  const [confirmInput, setConfirmInput] = useState('')
  const [pending, setPending] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const enabled = confirmInput === '/delete'

  useEffect(() => {
    if (open) {
      setConfirmInput('')
      setPending(false)
      // autofocus the input when modal opens
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  // Escape key closes modal
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const handleConfirm = async () => {
    if (!enabled || pending) return
    setPending(true)
    try {
      await clearAllData()
      toast.success('All application data cleared')
      setOpen(false)
    } catch {
      toast.error('Failed to clear data')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:border-red-300 dark:border-red-800 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:border-red-700"
      >
        <RotateCcw size={16} strokeWidth={1.75} />
        Reset data
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm data reset"
        >
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-zinc-900/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 animate-fade-up">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30">
                <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  Reset all data?
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  This will permanently delete <strong>all applications</strong> and their
                  details (status history, interview notes, next actions). This action
                  cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Type <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm dark:bg-zinc-800">/delete</code> to confirm
              </label>
              <input
                ref={inputRef}
                type="text"
                placeholder="/delete"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && enabled) {
                    handleConfirm()
                  }
                }}
                className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 transition-shadow focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none focus:shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-blue-500 dark:focus:ring-blue-900/30"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!enabled || pending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-600 dark:hover:bg-red-700"
              >
                {pending ? 'Deleting…' : 'Delete all data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}