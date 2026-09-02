import { Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ApplicationsProvider, useApplications } from './lib/useApplications'
import { applicationsToCsv, downloadCsv } from './lib/storage'
import { ApplicationForm, type ApplicationFormValues } from './components/ApplicationForm'
import { ApplicationsTable } from './components/ApplicationsTable'
import { ApplicationDetailModal } from './components/ApplicationDetailModal'
import { CSVTransfer } from './components/CSVTransfer'
import { Dashboard } from './components/Dashboard'
import { Sidebar } from './components/Sidebar'
import type { Application, ApplicationStatus, View, StatusHistoryEntry, InterviewNoteEntry, NextActionEntry } from './types'
import { STATUS_OPTIONS } from './types'

function AppShell() {
  const {
    applications,
    emails,
    resumeTags,
    addApplication,
    updateApplication,
    updateStatus,
    deleteApplication,
  } = useApplications()

  const [view, setView] = useState<View>('dashboard')
  const [editing, setEditing] = useState<Application | null>(null)
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all')

  function navigate(next: View) {
    if (next !== 'add') setEditing(null)
    setView(next)
  }

  function startEdit(application: Application) {
    setEditing(application)
    setView('add')
  }

  function handleFormSubmit(values: ApplicationFormValues) {
    if (editing) {
      updateApplication(editing.id, values)
    } else {
      addApplication(values)
    }
    setEditing(null)
    setView('applications')
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return applications
      .filter((app) => {
        const matchesStatus = statusFilter === 'all' || app.status === statusFilter
        const matchesQuery =
          needle.length === 0 ||
          app.company.toLowerCase().includes(needle) ||
          app.jobTitle.toLowerCase().includes(needle)
        return matchesStatus && matchesQuery
      })
      .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
  }, [applications, query, statusFilter])

  const statusHistoryMap = useMemo(() => {
    const map = new Map<string, StatusHistoryEntry[]>()
    applications.forEach((app) => {
      map.set(app.id, [
        {
          applicationId: app.id,
          status: app.status,
          note: 'Current stage',
          changedAt: app.updatedAt || app.createdAt,
        },
      ])
    })
    return map
  }, [applications])

  const interviewNotesMap = useMemo(() => {
    const map = new Map<string, InterviewNoteEntry[]>()
    applications.forEach((app) => {
      if (app.notes) {
        map.set(app.id, [
          {
            applicationId: app.id,
            notes: app.notes,
            date: app.updatedAt || app.createdAt,
            template: 'general',
          },
        ])
      }
    })
    return map
  }, [applications])

  const nextActionsMap = useMemo(() => {
    const map = new Map<string, NextActionEntry[]>()
    return map
  }, [])

  const titles: Record<View, string> = {
    dashboard: 'Dashboard',
    applications: 'Applications',
    add: editing ? 'Edit application' : 'Add application',
  }

  const subtitles: Record<View, string> = {
    dashboard: 'Overview of your job search momentum',
    applications: 'Search, filter and manage every application',
    add: editing
      ? `Update ${editing.company} · ${editing.jobTitle}`
      : 'Capture a new application to your pipeline',
  }

  return (
    <div className="flex min-h-screen bg-zinc-100">
      <Sidebar
        currentView={view}
        onNavigate={(next) => {
          if (next === 'add') setEditing(null)
          navigate(next)
        }}
      />
      <main className="min-w-0 flex-1 px-4 pt-16 pb-6 sm:px-6 md:p-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-fade-up">
          <div className="min-w-0 pl-1 md:pl-0">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
              {titles[view]}
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              {subtitles[view]}
            </p>
          </div>
          {view !== 'add' && (
            <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-600 shadow-sm sm:flex">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
              {applications.length} applications tracked
            </div>
          )}
        </header>

        {view === 'dashboard' && <Dashboard onNavigate={navigate} />}

        {view === 'applications' && (
          <div className="space-y-4">
            <div className="rounded-[14px] border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  <label className="relative w-full sm:min-w-[220px] sm:flex-1">
                    <Search
                      size={16}
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400"
                    />
                    <input
                      type="search"
                      placeholder="Search company or job title"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-white py-2 pr-3 pl-9 text-sm text-zinc-900 transition-shadow focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none focus:shadow-sm"
                    />
                  </label>
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as ApplicationStatus | 'all')
                    }
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 transition-shadow focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none focus:shadow-sm sm:w-auto"
                  >
                    <option value="all">All statuses</option>
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {(query.trim().length > 0 || statusFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('')
                        setStatusFilter('all')
                      }}
                      className="self-start rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      `job-applications-${new Date().toISOString().slice(0, 10)}.csv`,
                      applicationsToCsv(applications),
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 sm:w-auto sm:justify-start"
                >
                  <Download size={16} strokeWidth={1.75} />
                  Export CSV
                </button>
              </div>
              <div className="mt-4">
                <CSVTransfer
                  applications={applications}
                  onImport={async (imported) => {
                    for (const item of imported) {
                      if (!item.company || !item.jobTitle || !item.emailUsed || !item.resumeTag) continue
                      addApplication({
                        company: item.company,
                        jobTitle: item.jobTitle,
                        jobId: item.jobId ?? '',
                        appliedDate: item.appliedDate ?? new Date().toISOString().slice(0, 10),
                        emailUsed: item.emailUsed,
                        resumeTag: item.resumeTag,
                        hasReferral: Boolean(item.hasReferral),
                        referrerName: item.referrerName ?? '',
                        status: item.status ?? 'applied',
                        notes: item.notes ?? '',
                      })
                    }
                  }}
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-[14px] border border-dashed border-zinc-300 bg-white px-6 py-14 text-center text-sm text-zinc-500 animate-fade-up">
                <p className="font-medium text-zinc-700">
                  {applications.length === 0
                    ? 'No applications yet.'
                    : 'No applications match your search.'}
                </p>
                {applications.length === 0 && (
                  <p className="mt-1 text-xs text-zinc-500">
                    Add your first one to start tracking your pipeline.
                  </p>
                )}
              </div>
            ) : (
              <ApplicationsTable
                applications={filtered}
                variant="full"
                onStatusChange={updateStatus}
                onEdit={startEdit}
                onDelete={deleteApplication}
                onSelect={setSelectedApplication}
              />
            )}
          </div>
        )}

        {view === 'add' && (
          <ApplicationForm
            key={editing?.id ?? 'new'}
            initial={editing}
            knownEmails={emails}
            knownResumeTags={resumeTags}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setEditing(null)
              setView('applications')
            }}
          />
        )}
      </main>

      {selectedApplication && (
        <ApplicationDetailModal
          application={selectedApplication}
          statusHistory={statusHistoryMap.get(selectedApplication.id) ?? []}
          interviewNotes={interviewNotesMap.get(selectedApplication.id) ?? []}
          nextActions={nextActionsMap.get(selectedApplication.id) ?? []}
          onClose={() => setSelectedApplication(null)}
          onUpdateStatus={async (status, note) => {
            updateStatus(selectedApplication.id, status)
            if (note) {
              // stage 2 detail tracking can be extended later with a real data store
            }
          }}
          onAddInterviewNote={async () => {
            return
          }}
          onDeleteInterviewNote={async () => {
            return
          }}
          onAddNextAction={async () => {
            return
          }}
          onUpdateNextAction={async () => {
            return
          }}
          onDeleteNextAction={async () => {
            return
          }}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <ApplicationsProvider>
      <AppShell />
    </ApplicationsProvider>
  )
}
