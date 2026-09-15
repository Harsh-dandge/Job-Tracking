import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { db, auth } from './firebase'
import type {
  Application,
  ApplicationStatus,
  InterviewNoteEntry,
  NextActionEntry,
  StatusHistoryEntry,
} from '../types'

type ApplicationInput = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

type StageMaps = {
  statusHistories: Map<string, StatusHistoryEntry[]>
  interviewNotes: Map<string, InterviewNoteEntry[]>
  nextActions: Map<string, NextActionEntry[]>
}

interface ApplicationsContextValue extends StageMaps {
  applications: Application[]
  demoCount: number
  emails: string[]
  resumeTags: string[]
  addApplication: (input: ApplicationInput) => Promise<void>
  updateApplication: (id: string, input: ApplicationInput) => Promise<void>
  updateStatus: (id: string, status: ApplicationStatus, note?: string) => Promise<void>
  deleteApplication: (id: string) => Promise<void>
  addInterviewNote: (
    applicationId: string,
    note: Omit<InterviewNoteEntry, 'applicationId' | 'id'>,
  ) => Promise<void>
  deleteInterviewNote: (applicationId: string, noteId: string) => Promise<void>
  addNextAction: (
    applicationId: string,
    action: Omit<NextActionEntry, 'applicationId' | 'id'>,
  ) => Promise<void>
  updateNextAction: (
    applicationId: string,
    actionId: string,
    updates: Partial<NextActionEntry>,
  ) => Promise<void>
  deleteNextAction: (applicationId: string, actionId: string) => Promise<void>
  clearAllData: () => Promise<void>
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

function stageError(err: unknown, fallback: string): string {
  if (isPermissionError(err)) {
    return 'Permission denied. Check Firestore security rules for application stage data.'
  }
  return err instanceof Error ? err.message : fallback
}

function withoutUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>
}

export function FirebaseApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([])
  const [statusHistories, setStatusHistories] = useState<Map<string, StatusHistoryEntry[]>>(new Map())
  const [interviewNotes, setInterviewNotes] = useState<Map<string, InterviewNoteEntry[]>>(new Map())
  const [nextActions, setNextActions] = useState<Map<string, NextActionEntry[]>>(new Map())
  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)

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

  useEffect(() => {
    if (!user) {
      setApplications([])
      setStatusHistories(new Map())
      setInterviewNotes(new Map())
      setNextActions(new Map())
      setLoading(false)
      return
    }

    const userId = user.uid
    setLoading(true)
    let activeUnsubscribe: (() => void) | null = null
    let usingFallback = false
    const primaryQuery = query(
      collection(db, 'applications'),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc'),
    )
    const fallbackQuery = query(collection(db, 'applications'), where('userId', '==', userId))

    const setupSnapshot = (appQuery: typeof primaryQuery, applySort: boolean): (() => void) =>
      onSnapshot(
        appQuery,
        (snapshot) => {
          const apps = snapshot.docs.map((item) => ({ ...item.data(), id: item.id })) as Application[]
          if (applySort) {
            apps.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          }
          setApplications(apps)
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('[Firestore] snapshot error:', err)
          if (!usingFallback && isIndexError(err)) {
            usingFallback = true
            activeUnsubscribe = setupSnapshot(fallbackQuery, true)
            return
          }
          setError(isPermissionError(err)
            ? 'Permission denied. Check Firestore security rules for the applications collection.'
            : err instanceof Error ? err.message : 'Error loading applications')
          setApplications([])
          setLoading(false)
        },
      )

    activeUnsubscribe = setupSnapshot(primaryQuery, false)
    return () => {
      activeUnsubscribe?.()
    }
  }, [user])

  useEffect(() => {
    if (!user || applications.length === 0) {
      if (!user) {
        setStatusHistories(new Map())
        setInterviewNotes(new Map())
        setNextActions(new Map())
      }
      return
    }

    const unsubscribers: (() => void)[] = []
    const subscribeStage = <T extends StatusHistoryEntry | InterviewNoteEntry | NextActionEntry>(
      applicationId: string,
      stage: 'statusHistory' | 'interviewNotes' | 'nextActions',
      setMap: Dispatch<SetStateAction<Map<string, T[]>>>,
      seed?: (application: Application) => Omit<T, 'id'>,
    ) => {
      // Filter by userId so the query only binds to documents the caller owns —
      // this lets Firestore rules validate the query (no multi-owner doc leaks).
      // Ordering is done client-side by the components, so no composite index is
      // needed for the where() + orderBy() combination.
      const stageQuery = query(
        collection(db, 'applications', applicationId, stage),
        where('userId', '==', user.uid),
      )
      unsubscribers.push(onSnapshot(stageQuery, async (snapshot) => {
        if (snapshot.empty && seed) {
          const app = applications.find((item) => item.id === applicationId)
          if (app) {
            try {
              await addDoc(collection(db, 'applications', applicationId, stage), {
                ...seed(app), applicationId, userId: user.uid,
              })
            } catch (err) {
              console.error(`[Firestore] seed ${stage} error:`, err)
            }
          }
        }
        const entries = snapshot.docs.map((item) => ({
          ...item.data(), id: item.id, applicationId,
        })) as T[]
        setMap((previous) => {
          const next = new Map(previous)
          next.set(applicationId, entries)
          return next
        })
      }, (err) => {
        console.error(`[Firestore] ${stage} snapshot error:`, err)
        setError(stageError(err, `Error loading ${stage}`))
      }))
    }

    applications.forEach((application) => {
      subscribeStage(application.id, 'statusHistory', setStatusHistories, (app) => ({
        applicationId: app.id,
        status: app.status,
        note: 'Application created before stage tracking was enabled',
        changedAt: app.createdAt || app.updatedAt,
      }) as Omit<StatusHistoryEntry, 'id'>)
      subscribeStage(application.id, 'interviewNotes', setInterviewNotes)
      subscribeStage(application.id, 'nextActions', setNextActions)
    })
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [applications, user])

  const addApplication = useCallback(async (input: ApplicationInput) => {
    if (!user) throw new Error('User not authenticated')
    try {
      const now = new Date().toISOString()
      const appRef = doc(collection(db, 'applications'))
      const batch = writeBatch(db)
      batch.set(appRef, { ...input, userId: user.uid, createdAt: now, updatedAt: now })
      const historyRef = doc(collection(db, 'applications', appRef.id, 'statusHistory'))
      batch.set(historyRef, {
        applicationId: appRef.id, userId: user.uid, status: input.status,
        note: 'Application created', changedAt: now,
      })
      await batch.commit()
    } catch (err) {
      console.error('[Firestore] addApplication error:', err)
      setError(stageError(err, 'Error adding application'))
      throw err
    }
  }, [user])

  const updateApplication = useCallback(async (id: string, input: ApplicationInput) => {
    if (!user) throw new Error('User not authenticated')
    try {
      await updateDoc(doc(db, 'applications', id), { ...input, updatedAt: new Date().toISOString() })
    } catch (err) {
      console.error('[Firestore] updateApplication error:', err)
      setError(stageError(err, 'Error updating application'))
      throw err
    }
  }, [user])

  const updateStatus = useCallback(async (id: string, status: ApplicationStatus, note?: string) => {
    if (!user) throw new Error('User not authenticated')
    try {
      const now = new Date().toISOString()
      const batch = writeBatch(db)
      batch.update(doc(db, 'applications', id), { status, updatedAt: now })
      batch.set(doc(collection(db, 'applications', id, 'statusHistory')), {
        applicationId: id, userId: user.uid, status, note: note?.trim() || '', changedAt: now,
      })
      await batch.commit()
    } catch (err) {
      console.error('[Firestore] updateStatus error:', err)
      setError(stageError(err, 'Error updating status'))
      throw err
    }
  }, [user])

  const addInterviewNote = useCallback(async (applicationId: string, note: Omit<InterviewNoteEntry, 'applicationId' | 'id'>) => {
    if (!user) throw new Error('User not authenticated')
    try {
      await addDoc(collection(db, 'applications', applicationId, 'interviewNotes'), {
        ...withoutUndefined(note), applicationId, userId: user.uid,
      })
    } catch (err) {
      console.error('[Firestore] addInterviewNote error:', err)
      setError(stageError(err, 'Error adding interview note'))
      throw err
    }
  }, [user])

  const deleteInterviewNote = useCallback(async (applicationId: string, noteId: string) => {
    if (!user) throw new Error('User not authenticated')
    try {
      await deleteDoc(doc(db, 'applications', applicationId, 'interviewNotes', noteId))
    } catch (err) {
      console.error('[Firestore] deleteInterviewNote error:', err)
      setError(stageError(err, 'Error deleting interview note'))
      throw err
    }
  }, [user])

  const addNextAction = useCallback(async (applicationId: string, action: Omit<NextActionEntry, 'applicationId' | 'id'>) => {
    if (!user) throw new Error('User not authenticated')
    try {
      await addDoc(collection(db, 'applications', applicationId, 'nextActions'), {
        ...withoutUndefined(action), applicationId, userId: user.uid,
      })
    } catch (err) {
      console.error('[Firestore] addNextAction error:', err)
      setError(stageError(err, 'Error adding next action'))
      throw err
    }
  }, [user])

  const updateNextAction = useCallback(async (applicationId: string, actionId: string, updates: Partial<NextActionEntry>) => {
    if (!user) throw new Error('User not authenticated')
    try {
      const { id: _id, applicationId: _applicationId, ...safeUpdates } = updates
      void _id
      void _applicationId
      await updateDoc(
        doc(db, 'applications', applicationId, 'nextActions', actionId),
        withoutUndefined(safeUpdates),
      )
    } catch (err) {
      console.error('[Firestore] updateNextAction error:', err)
      setError(stageError(err, 'Error updating next action'))
      throw err
    }
  }, [user])

  const deleteNextAction = useCallback(async (applicationId: string, actionId: string) => {
    if (!user) throw new Error('User not authenticated')
    try {
      await deleteDoc(doc(db, 'applications', applicationId, 'nextActions', actionId))
    } catch (err) {
      console.error('[Firestore] deleteNextAction error:', err)
      setError(stageError(err, 'Error deleting next action'))
      throw err
    }
  }, [user])

  const deleteApplication = useCallback(async (id: string) => {
    if (!user) throw new Error('User not authenticated')
    try {
      const batch = writeBatch(db)
      for (const stage of ['statusHistory', 'interviewNotes', 'nextActions'] as const) {
        const snapshot = await getDocs(collection(db, 'applications', id, stage))
        snapshot.docs.forEach((item) => batch.delete(item.ref))
      }
      batch.delete(doc(db, 'applications', id))
      await batch.commit()
    } catch (err) {
      console.error('[Firestore] deleteApplication error:', err)
      setError(stageError(err, 'Error deleting application'))
      throw err
    }
  }, [user])

  const clearAllData = useCallback(async () => {
    if (!user) return
    try {
      const BATCH_LIMIT = 400
      const appSnapshot = await getDocs(
        query(collection(db, 'applications'), where('userId', '==', user.uid)),
      )
      let pending: Array<ReturnType<typeof doc>> = []
      for (const appDoc of appSnapshot.docs) {
        const stages = ['statusHistory', 'interviewNotes', 'nextActions'] as const
        for (const stage of stages) {
          const stageSnapshot = await getDocs(
            query(collection(db, 'applications', appDoc.id, stage), where('userId', '==', user.uid)),
          )
          stageSnapshot.docs.forEach((d) => pending.push(d.ref))
        }
        pending.push(appDoc.ref)
        if (pending.length >= BATCH_LIMIT) {
          const batch = writeBatch(db)
          pending.forEach((ref) => batch.delete(ref))
          await batch.commit()
          pending = []
        }
      }
      if (pending.length > 0) {
        const batch = writeBatch(db)
        pending.forEach((ref) => batch.delete(ref))
        await batch.commit()
      }
      setApplications([])
      setStatusHistories(new Map())
      setInterviewNotes(new Map())
      setNextActions(new Map())
    } catch (err) {
      console.error('[Firestore] clearAllData error:', err)
      setError(stageError(err, 'Error clearing all data'))
      throw err
    }
  }, [user])
  const logout = useCallback(async () => {
    try { await signOut(auth) } catch (err) {
      console.error('[Auth] signOut error:', err)
      setError(err instanceof Error ? err.message : 'Error signing out')
    }
  }, [])

  const emails = useMemo(() => [...new Set(applications.map((app) => app.emailUsed.trim()).filter(Boolean))].sort(), [applications])
  const resumeTags = useMemo(() => [...new Set(applications.map((app) => app.resumeTag.trim()).filter(Boolean))].sort(), [applications])

  const value = useMemo<ApplicationsContextValue>(() => ({
    applications, statusHistories, interviewNotes, nextActions, demoCount: 0,
    emails, resumeTags, addApplication, updateApplication, updateStatus,
    deleteApplication, addInterviewNote, deleteInterviewNote, addNextAction,
    updateNextAction, deleteNextAction, clearAllData, loading, authLoading,
    error, user, logout,
  }), [
    applications, statusHistories, interviewNotes, nextActions, emails, resumeTags,
    addApplication, updateApplication, updateStatus, deleteApplication,
    addInterviewNote, deleteInterviewNote, addNextAction, updateNextAction,
    deleteNextAction, clearAllData, loading, authLoading, error, user, logout,
  ])

  return createElement(ApplicationsContext.Provider, { value }, children)
}

export function useApplications(): ApplicationsContextValue {
  const ctx = useContext(ApplicationsContext)
  if (!ctx) throw new Error('useApplications must be used within FirebaseApplicationsProvider')
  return ctx
}
