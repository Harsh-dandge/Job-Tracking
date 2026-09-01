import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Application, ApplicationStatus, StoredData } from '../types'
import { createDemoData, loadData, saveData } from './storage'

type ApplicationInput = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

interface ApplicationsContextValue {
  applications: Application[]
  demoCount: number
  emails: string[]
  resumeTags: string[]
  addApplication: (input: ApplicationInput) => Application
  updateApplication: (id: string, input: ApplicationInput) => void
  updateStatus: (id: string, status: ApplicationStatus) => void
  deleteApplication: (id: string) => void
  clearDemoData: () => void
}

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null)

function persist(next: StoredData): StoredData {
  saveData(next)
  return next
}

function initialState(): StoredData {
  const existing = loadData()
  if (existing) return existing
  return persist(createDemoData())
}

export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoredData>(initialState)

  const addApplication = useCallback((input: ApplicationInput) => {
    const now = new Date().toISOString()
    const application: Application = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    setData((prev) =>
      persist({
        ...prev,
        applications: [application, ...prev.applications],
      }),
    )
    return application
  }, [])

  const updateApplication = useCallback((id: string, input: ApplicationInput) => {
    const now = new Date().toISOString()
    setData((prev) =>
      persist({
        ...prev,
        applications: prev.applications.map((app) =>
          app.id === id ? { ...app, ...input, id, updatedAt: now } : app,
        ),
      }),
    )
  }, [])

  const updateStatus = useCallback((id: string, status: ApplicationStatus) => {
    const now = new Date().toISOString()
    setData((prev) =>
      persist({
        ...prev,
        applications: prev.applications.map((app) =>
          app.id === id ? { ...app, status, updatedAt: now } : app,
        ),
      }),
    )
  }, [])

  const deleteApplication = useCallback((id: string) => {
    setData((prev) =>
      persist({
        applications: prev.applications.filter((app) => app.id !== id),
        demoIds: prev.demoIds.filter((demoId) => demoId !== id),
      }),
    )
  }, [])

  const clearDemoData = useCallback(() => {
    setData((prev) => {
      const demoSet = new Set(prev.demoIds)
      return persist({
        applications: prev.applications.filter((app) => !demoSet.has(app.id)),
        demoIds: [],
      })
    })
  }, [])

  const emails = useMemo(() => {
    const unique = new Set(
      data.applications.map((app) => app.emailUsed.trim()).filter(Boolean),
    )
    return [...unique].sort((a, b) => a.localeCompare(b))
  }, [data.applications])

  const resumeTags = useMemo(() => {
    const unique = new Set(
      data.applications.map((app) => app.resumeTag.trim()).filter(Boolean),
    )
    return [...unique].sort((a, b) => a.localeCompare(b))
  }, [data.applications])

  const demoCount = useMemo(() => {
    const demoSet = new Set(data.demoIds)
    return data.applications.filter((app) => demoSet.has(app.id)).length
  }, [data])

  const value = useMemo(
    () => ({
      applications: data.applications,
      demoCount,
      emails,
      resumeTags,
      addApplication,
      updateApplication,
      updateStatus,
      deleteApplication,
      clearDemoData,
    }),
    [
      data.applications,
      demoCount,
      emails,
      resumeTags,
      addApplication,
      updateApplication,
      updateStatus,
      deleteApplication,
      clearDemoData,
    ],
  )

  return createElement(ApplicationsContext.Provider, { value }, children)
}

export function useApplications(): ApplicationsContextValue {
  const ctx = useContext(ApplicationsContext)
  if (!ctx) {
    throw new Error('useApplications must be used within ApplicationsProvider')
  }
  return ctx
}
