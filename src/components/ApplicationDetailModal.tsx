import { X } from 'lucide-react'
import type {
  Application,
  ApplicationStatus,
  InterviewNoteEntry,
  NextActionEntry,
  StatusHistoryEntry,
} from '../types'
import { StatusHistory } from './StatusHistory'
import { InterviewNotes } from './InterviewNotes'
import { NextActions } from './NextActions'
import { StatusBadge } from './StatusBadge'
import { formatDistanceToNow, parseISO } from 'date-fns'

interface ApplicationDetailModalProps {
  application: Application
  statusHistory: StatusHistoryEntry[]
  interviewNotes: InterviewNoteEntry[]
  nextActions: NextActionEntry[]
  onClose: () => void
  onUpdateStatus: (status: ApplicationStatus, note?: string) => Promise<void>
  onAddInterviewNote: (note: Omit<InterviewNoteEntry, 'applicationId' | 'id'>) => Promise<void>
  onDeleteInterviewNote: (noteId: string) => Promise<void>
  onAddNextAction: (action: Omit<NextActionEntry, 'applicationId' | 'id'>) => Promise<void>
  onUpdateNextAction: (actionId: string, updates: Partial<NextActionEntry>) => Promise<void>
  onDeleteNextAction: (actionId: string) => Promise<void>
  isLoading?: boolean
}

export function ApplicationDetailModal({
  application,
  statusHistory,
  interviewNotes,
  nextActions,
  onClose,
  onUpdateStatus,
  onAddInterviewNote,
  onDeleteInterviewNote,
  onAddNextAction,
  onUpdateNextAction,
  onDeleteNextAction,
  isLoading = false,
}: ApplicationDetailModalProps) {
  const daysAgo = formatDistanceToNow(parseISO(application.appliedDate), {
    addSuffix: true,
  })

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end overflow-hidden bg-zinc-900/40 backdrop-blur-sm animate-fade-in md:items-start md:overflow-y-auto">
      {/* Drawer panel */}
      <div className="h-full w-full max-w-full animate-fade-up overflow-y-auto border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl md:max-w-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-4 backdrop-blur sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl">
                  {application.jobTitle}
                </h2>
                <StatusBadge status={application.status} />
              </div>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{application.company}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-4 pb-12 sm:space-y-8 sm:p-6">
          {/* Overview section */}
          <section className="space-y-4">
            <h3 className="font-medium text-zinc-900 dark:text-zinc-100">Application details</h3>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 p-4">
                <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  Applied date
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {application.appliedDate} ({daysAgo})
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 p-4">
                <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  Job ID
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {application.jobId || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 p-4">
                <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  Email used
                </p>
                <p className="mt-1 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {application.emailUsed}
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 p-4">
                <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  Resume tag
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {application.resumeTag}
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 p-4">
                <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  Referral
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {application.hasReferral
                    ? `Yes${application.referrerName ? ` · ${application.referrerName}` : ''}`
                    : 'No'}
                </p>
              </div>
            </div>

            {application.jobDescription && (
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 p-4">
                <p className="text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  Job description
                </p>
                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 line-clamp-3">
                  {application.jobDescription}
                </p>
              </div>
            )}
          </section>

          <hr className="border-zinc-200 dark:border-zinc-800" />

          {/* Status history */}
          <section>
            <StatusHistory
              applicationId={application.id}
              history={statusHistory}
              onUpdateStatus={onUpdateStatus}
              isLoading={isLoading}
            />
          </section>

          <hr className="border-zinc-200 dark:border-zinc-800" />

          {/* Interview notes */}
          <section>
            <InterviewNotes
              applicationId={application.id}
              notes={interviewNotes}
              onAddNote={onAddInterviewNote}
              onDeleteNote={onDeleteInterviewNote}
              isLoading={isLoading}
            />
          </section>

          <hr className="border-zinc-200 dark:border-zinc-800" />

          {/* Next actions */}
          <section>
            <NextActions
              applicationId={application.id}
              actions={nextActions}
              onAddAction={onAddNextAction}
              onUpdateAction={onUpdateNextAction}
              onDeleteAction={onDeleteNextAction}
              isLoading={isLoading}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
