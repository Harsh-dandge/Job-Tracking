import { Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Toaster } from 'sonner'
import { FirebaseApplicationsProvider, useApplications } from './lib/useFirebaseApplications'
import { ThemeProvider } from './lib/ThemeContext'
import { CSVTransfer } from './components/CSVTransfer'
import { Dashboard } from './components/Dashboard'
import { Sidebar } from './components/Sidebar'
import { ApplicationsTable } from './components/ApplicationsTable'
import { ApplicationForm } from './components/ApplicationForm'
import { ApplicationDetailModal } from './components/ApplicationDetailModal'
import { LoginForm } from './components/LoginForm'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ResetDataButton } from './components/ResetDataButton'
import type { Application, ApplicationStatus, View } from './types'
import { STATUS_OPTIONS } from './types'
import { exportApplicationsToCSV } from './lib/csvUtils'
import { JobDiscovery } from './components/JobDiscovery'
import { JobBuddy } from './components/JobBuddy'

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-950 dark:via-zinc-950 dark:to-indigo-950">
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <div className="size-12 rounded-full border-4 border-blue-100 dark:border-blue-800" />
          <div className="absolute top-0 left-0 size-12 animate-spin rounded-full border-4 border-transparent border-t-blue-600" />
        </div>
        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Loading Job Tracker...</p>
      </div>
    </div>
  )
}

function AppShell() {
  const {
    applications,
    statusHistories,
    interviewNotes,
    nextActions,
    emails,
    resumeTags,
    addApplication,
    updateApplication,
    updateStatus,
    deleteApplication,
    addInterviewNote,
    deleteInterviewNote,
    addNextAction,
    updateNextAction,
    deleteNextAction,
    loading,
    authLoading,
    error,
    user,
  } = useApplications()

  const [view, setView] = useState<View>('dashboard')
  const [editing, setEditing] = useState<Application | null>(null)
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all')

  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURN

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

  // Stage data comes from Firestore via the provider
  const statusHistoryMap = statusHistories
  const interviewNotesMap = interviewNotes
  const nextActionsMap = nextActions

  // CONDITIONAL RETURNS COME AFTER ALL HOOKS

  if (authLoading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <LoginForm />
  }

  function navigate(next: View) {
    if (next !== 'add') setEditing(null)
    setView(next)
  }

  function startEdit(application: Application) {
    setEditing(application)
    setView('add')
  }

  async function handleFormSubmit(values: any) {
    try {
      if (editing) {
        await updateApplication(editing.id, values)
      } else {
        await addApplication(values)
      }
      setEditing(null)
      setView('applications')
    } catch {
      // Error is already set in the provider's state and displayed in the UI
    }
  }

  const titles: Record<View, string> = {
    dashboard: 'Dashboard',
    applications: 'Applications',
    discover: 'Discover jobs',
    add: editing ? 'Edit application' : 'Add application',
  }

  const subtitles: Record<View, string> = {
    dashboard: 'Overview of your job search momentum',
    applications: 'Search, filter and manage every application',
    discover: 'Find current openings from job boards',
    add: editing
      ? `Update ${editing.company} · ${editing.jobTitle}`
      : 'Capture a new application to your pipeline',
  }

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-zinc-100 dark:bg-zinc-950">
      <Sidebar
        currentView={view}
        onNavigate={(next) => {
          if (next === 'add') setEditing(null)
          navigate(next)
        }}
      />
      <main className="w-full max-w-full min-w-0 flex-1 px-4 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-[calc(4.75rem+env(safe-area-inset-top,0px))] sm:px-6 sm:pt-16 md:p-8 md:pb-8 md:pt-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-fade-up">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {titles[view]}
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitles[view]}</p>
          </div>
          {view !== 'add' && (
            <div className="hidden items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 shadow-sm sm:flex">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
              {applications.length} applications tracked
            </div>
          )}
        </header>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-800 dark:text-red-300">
            {error}
          </div>
        )}

        {view === 'dashboard' && <Dashboard onNavigate={navigate} />}

        {view === 'discover' && <JobDiscovery userId={user.uid} />}

        {view === 'applications' && (
          <div className="space-y-4">
            <div className="rounded-[14px] border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  <label className="relative w-full sm:min-w-[220px] sm:flex-1">
                    <Search
                      size={16}
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                    />
                    <input
                      type="search"
                      placeholder="Search company or job title"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 py-2 pr-3 pl-9 text-sm text-zinc-900 dark:text-zinc-100 transition-shadow focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:outline-none focus:shadow-sm"
                    />
                  </label>
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as ApplicationStatus | 'all')
                    }
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-800 dark:text-zinc-200 transition-shadow focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:outline-none focus:shadow-sm"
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
                      className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportApplicationsToCSV(applications)}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-700"
                  >
                    <Download size={16} strokeWidth={1.75} />
                    Export CSV
                  </button>
                  <ResetDataButton />
                </div>
              </div>
              <div className="mt-4">
                <CSVTransfer
                  applications={applications}
                  onImport={async (imported) => {
                    for (const item of imported) {
                      if (!item.company || !item.jobTitle || !item.emailUsed || !item.resumeTag) continue
                      await addApplication({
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

            {loading && applications.length === 0 ? (
              <div className="rounded-[14px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-14 text-center text-sm text-zinc-500 dark:text-zinc-400 animate-fade-up">
                <p className="font-medium text-zinc-700 dark:text-zinc-200">Loading applications...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-[14px] border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-14 text-center text-sm text-zinc-500 dark:text-zinc-400 animate-fade-up">
                <p className="font-medium text-zinc-700 dark:text-zinc-200">
                  {applications.length === 0 ? 'No applications yet.' : 'No applications match your search.'}
                </p>
                {applications.length === 0 && (
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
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
          onUpdateStatus={(status, note) =>
            updateStatus(selectedApplication.id, status, note)
          }
          onAddInterviewNote={(note) =>
            addInterviewNote(selectedApplication.id, note)
          }
          onDeleteInterviewNote={(noteId) =>
            deleteInterviewNote(selectedApplication.id, noteId)
          }
          onAddNextAction={(action) =>
            addNextAction(selectedApplication.id, action)
          }
          onUpdateNextAction={(actionId, updates) =>
            updateNextAction(selectedApplication.id, actionId, updates)
          }
          onDeleteNextAction={(actionId) =>
            deleteNextAction(selectedApplication.id, actionId)
          }
        />
      )}
      <JobBuddy onDiscover={() => navigate('discover')} />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseApplicationsProvider>
        <ThemeProvider>
          <AppShell />
          <Toaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </FirebaseApplicationsProvider>
    </ErrorBoundary>
  )
}
