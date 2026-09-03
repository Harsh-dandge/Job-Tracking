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
  orderBy,
} from 'firebase/firestore'
import {
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth'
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
  authLoading: boolean
  error: string | null
  user: User | null
  logout: () => Promise<void>
}

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null)

function isPermissionError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const msg = err.message.toLowerCase()
  return msg.includes('permission') || msg.includes('insufficient')
}

function isIndexError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const msg = err.message.toLowerCase()
  return msg.includes('index') || msg.includes('requires an index')
}

export function FirebaseApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)

  // Listen to auth state changes
  useEffect(() => {
    let mounted = true
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        if (!mounted) return
        setUser(nextUser)
        setAuthLoading(false)
      },
      (authError) => {
        if (!mounted) return
        console.error('[Auth] state change error:', authError)
        setError(authError instanceof Error ? authError.message : 'Auth error')
        setAuthLoading(false)
      },
    )
    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  // Listen to applications when user changes
  useEffect(() => {
    if (!user) {
      setApplications([])
      setLoading(false)
      return
    }

    const userId = user.uid
    setLoading(true)

    // Primary query: where + orderBy (requires composite index)
    const primaryQuery = query(
      collection(db, 'applications'),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc'),
    )

    // Fallback query: where only (no composite index needed)
    const fallbackQuery = query(
      collection(db, 'applications'),
      where('userId', '==', userId),
    )

    let activeUnsubscribe: (() => void) | null = null
    let usingFallback = false

    const setupSnapshot = (
      q: typeof primaryQuery,
      applySort: boolean,
    ): (() => void) => {
      return onSnapshot(
        q,
        (snapshot) => {
          const apps = snapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id,
          })) as Application[]
          if (applySort) {
            apps.sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime(),
            )
          }
          setApplications(apps)
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('[Firestore] snapshot error:', err)
          if (!usingFallback && isIndexError(err)) {
            console.warn(
              '[Firestore] Composite index missing — falling back to client-side sort',
            )
            usingFallback = true
            activeUnsubscribe = setupSnapshot(fallbackQuery, true)
            return
          }
          if (isPermissionError(err)) {
            setError(
              'Permission denied. Check Firestore security rules for the applications collection.',
            )
          } else {
            setError(
              err instanceof Error ? err.message : 'Error loading applications',
            )
          }
          setApplications([])
          setLoading(false)
        },
      )
    }

    activeUnsubscribe = setupSnapshot(primaryQuery, false)

    return () => {
      if (activeUnsubscribe) activeUnsubscribe()
    }
  }, [user])

  const addApplication = useCallback(
    async (input: ApplicationInput) => {
      if (!user) throw new Error('User not authenticated')
      try {
        const now = new Date().toISOString()
        await addDoc(collection(db, 'applications'), {
          ...input,
          userId: user.uid,
          createdAt: now,
          updatedAt: now,
        })
      } catch (err) {
        console.error('[Firestore] addApplication error:', err)
        const message = err instanceof Error ? err.message : 'Error adding application'
        setError(message)
        throw err
      }
    },
    [user],
  )

  const updateApplication = useCallback(
    async (id: string, input: ApplicationInput) => {
      if (!user) throw new Error('User not authenticated')
      try {
        const now = new Date().toISOString()
        await updateDoc(doc(db, 'applications', id), {
          ...input,
          updatedAt: now,
        })
      } catch (err) {
        console.error('[Firestore] updateApplication error:', err)
        const message = err instanceof Error ? err.message : 'Error updating application'
        setError(message)
        throw err
      }
    },
    [user],
  )

  const updateStatus = useCallback(
    async (id: string, status: ApplicationStatus) => {
      if (!user) throw new Error('User not authenticated')
      try {
        const now = new Date().toISOString()
        await updateDoc(doc(db, 'applications', id), {
          status,
          updatedAt: now,
        })
      } catch (err) {
        console.error('[Firestore] updateStatus error:', err)
        const message = err instanceof Error ? err.message : 'Error updating status'
        setError(message)
        throw err
      }
    },
    [user],
  )

  const deleteApplication = useCallback(
    async (id: string) => {
      if (!user) throw new Error('User not authenticated')
      try {
        await deleteDoc(doc(db, 'applications', id))
      } catch (err) {
        console.error('[Firestore] deleteApplication error:', err)
        const message = err instanceof Error ? err.message : 'Error deleting application'
        setError(message)
        throw err
      }
    },
    [user],
  )

  const clearDemoData = useCallback(async () => {
    return Promise.resolve()
  }, [])

  const logout = useCallback(async () => {
    try {
      await signOut(auth)
    } catch (err) {
      console.error('[Auth] signOut error:', err)
      const message = err instanceof Error ? err.message : 'Error signing out'
      setError(message)
    }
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
      authLoading,
      error,
      user,
      logout,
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
      authLoading,
      error,
      user,
      logout,
    ],
  )

  return createElement(ApplicationsContext.Provider, { value }, children)
}

export function useApplications(): ApplicationsContextValue {
  const ctx = useContext(ApplicationsContext)
  if (!ctx) {
    throw new Error('useApplications must be used within FirebaseApplicationsProvider')
  }
  return ctx
}
