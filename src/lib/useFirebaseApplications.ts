import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  collection,
  query,
  where,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from 'firebase/firestore'
import { db, auth } from './firebase'
import type { Application, ApplicationStatus } from '../types'

type ApplicationInput = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

interface ApplicationsContextValue {
  applications: Application[]
  demoCount: number
  emails: string[]
  resumeTags: string[]
  addApplication: (input: ApplicationInput) => Promise<void>
  updateApplication: (id: string, input: ApplicationInput) => Promise<void>
  updateStatus: (id: string, status: ApplicationStatus) => Promise<void>
  deleteApplication: (id: string) => Promise<void>
  clearDemoData: () => Promise<void>
  loading: boolean
  error: string | null
}

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null)

export function FirebaseApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const currentUser = auth.currentUser

  // Set up real-time listener
  useEffect(() => {
    if (!currentUser) {
      setApplications([])
      setLoading(false)
      return
    }

    setLoading(true)
    const q = query(
      collection(db, 'applications'),
      where('userId', '==', currentUser.uid),
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const apps = snapshot.docs
          .map((doc) => ({
            ...doc.data(),
            id: doc.id,
          }))
          .sort(
            (a, b) => {
              const aDate = (a as unknown as Record<string, unknown>).updatedAt as string
              const bDate = (b as unknown as Record<string, unknown>).updatedAt as string
              return new Date(bDate).getTime() - new Date(aDate).getTime()
            },
          ) as Application[]
        setApplications(apps)
        setError(null)
        setLoading(false)
      },
      (err) => {
        setError(err instanceof Error ? err.message : 'Error loading applications')
        setLoading(false)
      },
    )

    return unsubscribe
  }, [currentUser])

  const addApplication = useCallback(
    async (input: ApplicationInput) => {
      if (!currentUser) throw new Error('User not authenticated')
      try {
        const now = new Date().toISOString()
        await addDoc(collection(db, 'applications'), {
          ...input,
          userId: currentUser.uid,
          createdAt: now,
          updatedAt: now,
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error adding application'
        setError(message)
        throw err
      }
    },
    [currentUser],
  )

  const updateApplication = useCallback(
    async (id: string, input: ApplicationInput) => {
      if (!currentUser) throw new Error('User not authenticated')
      try {
        const now = new Date().toISOString()
        await updateDoc(doc(db, 'applications', id), {
          ...input,
          updatedAt: now,
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error updating application'
        setError(message)
        throw err
      }
    },
    [currentUser],
  )

  const updateStatus = useCallback(
    async (id: string, status: ApplicationStatus) => {
      if (!currentUser) throw new Error('User not authenticated')
      try {
        const now = new Date().toISOString()
        await updateDoc(doc(db, 'applications', id), {
          status,
          updatedAt: now,
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error updating status'
        setError(message)
        throw err
      }
    },
    [currentUser],
  )

  const deleteApplication = useCallback(
    async (id: string) => {
      if (!currentUser) throw new Error('User not authenticated')
      try {
        await deleteDoc(doc(db, 'applications', id))
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error deleting application'
        setError(message)
        throw err
      }
    },
    [currentUser],
  )

  const clearDemoData = useCallback(async () => {
    // Not needed for Firebase version, but kept for compatibility
    return Promise.resolve()
  }, [])

  const emails = useMemo(() => {
    const unique = new Set(
      applications.map((app) => app.emailUsed.trim()).filter(Boolean),
    )
    return [...unique].sort((a, b) => a.localeCompare(b))
  }, [applications])

  const resumeTags = useMemo(() => {
    const unique = new Set(
      applications.map((app) => app.resumeTag.trim()).filter(Boolean),
    )
    return [...unique].sort((a, b) => a.localeCompare(b))
  }, [applications])

  const value = useMemo(
    () => ({
      applications,
      demoCount: 0,
      emails,
      resumeTags,
      addApplication,
      updateApplication,
      updateStatus,
      deleteApplication,
      clearDemoData,
      loading,
      error,
    }),
    [
      applications,
      emails,
      resumeTags,
      addApplication,
      updateApplication,
      updateStatus,
      deleteApplication,
      clearDemoData,
      loading,
      error,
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
