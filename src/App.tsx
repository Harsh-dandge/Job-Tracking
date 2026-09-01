import { Download, Search, LogOut } from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { FirebaseApplicationsProvider, useApplications } from './lib/useFirebaseApplications'
import { applicationsToCsv, downloadCsv } from './lib/storage'
import { ApplicationForm, type ApplicationFormValues } from './components/ApplicationForm'
import { ApplicationsTable } from './components/ApplicationsTable'
import { ApplicationDetailModal } from './components/ApplicationDetailModal'
import { CSVTransfer } from './components/CSVTransfer'
import { Dashboard } from './components/Dashboard'
import { Sidebar } from './components/Sidebar'
import { LoginForm } from './components/LoginForm'
import { authService } from './lib/authService'
import type { Application, ApplicationStatus, View, StatusHistoryEntry, InterviewNoteEntry, NextActionEntry } from './types'
import { STATUS_OPTIONS } from './types'
import type { User } from 'firebase/auth'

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

  return (
    <div className="flex min-h-screen bg-zinc-100">
      <Sidebar
        currentView={view}
        onNavigate={(next) => {
          if (next === 'add') setEditing(null)
          navigate(next)
        }}
      />
      <main className="min-w-0 flex-1 p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-medium text-zinc-900">{titles[view]}</h1>
          <button
            onClick={() => authService.logout()}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>

        {view === 'dashboard' && <Dashboard onNavigate={navigate} />}

        {view === 'applications' && (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="relative min-w-[220px] flex-1">
                    <Search
                      size={16}
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400"
                    />
                    <input
                      type="search"
                      placeholder="Search company or job title"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-white py-2 pr-3 pl-9 text-sm text-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    />
                  </label>
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as ApplicationStatus | 'all')
                    }
                    className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                  >
                    <option value="all">All statuses</option>
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      `job-applications-${new Date().toISOString().slice(0, 10)}.csv`,
                      applicationsToCsv(applications),
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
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
              <div className="rounded-[12px] border border-zinc-200 bg-white px-6 py-12 text-center text-sm text-zinc-500">
                {applications.length === 0
                  ? 'No applications yet.'
                  : 'No applications match your search.'}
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
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = authService.onAuthChange((currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm />
  }

  return (
    <FirebaseApplicationsProvider>
      <AppShell />
    </FirebaseApplicationsProvider>
  )
}
