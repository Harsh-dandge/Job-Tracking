import { useEffect, useState, useCallback } from 'react'
import { db } from './db'
import type {
  Application,
  ApplicationStatus,
  InterviewNoteEntry,
  NextActionEntry,
  StatusHistoryEntry,
} from '../types'
import type { ApplicationFormValues } from '../components/ApplicationForm'

type ApplicationInput = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

export function useDexieApplications() {
  const [applications, setApplications] = useState<Application[]>([])
  const [statusHistories, setStatusHistories] = useState<
    Map<string, StatusHistoryEntry[]>
  >(new Map())
  const [interviewNotes, setInterviewNotes] = useState<
    Map<string, InterviewNoteEntry[]>
  >(new Map())
  const [nextActions, setNextActions] = useState<Map<string, NextActionEntry[]>>(
    new Map(),
  )
  const [isLoading, setIsLoading] = useState(true)

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      try {
        const apps = await db.applications.toArray()
        setApplications(apps)

        // Load status histories
        const histories = await db.statusHistory.toArray()
        const historyMap = new Map<string, StatusHistoryEntry[]>()
        histories.forEach((h) => {
          if (!historyMap.has(h.applicationId)) {
            historyMap.set(h.applicationId, [])
          }
          historyMap.get(h.applicationId)!.push({ ...h, id: String(h.id) })
        })
        setStatusHistories(historyMap)

        // Load interview notes
        const notes = await db.interviewNotes.toArray()
        const notesMap = new Map<string, InterviewNoteEntry[]>()
        notes.forEach((n) => {
          if (!notesMap.has(n.applicationId)) {
            notesMap.set(n.applicationId, [])
          }
          notesMap.get(n.applicationId)!.push({ ...n, id: String(n.id) })
        })
        setInterviewNotes(notesMap)

        // Load next actions
        const actions = await db.nextActions.toArray()
        const actionsMap = new Map<string, NextActionEntry[]>()
        actions.forEach((a) => {
          if (!actionsMap.has(a.applicationId)) {
            actionsMap.set(a.applicationId, [])
          }
          actionsMap.get(a.applicationId)!.push({ ...a, id: String(a.id) })
        })
        setNextActions(actionsMap)
      } catch (error) {
        console.error('Failed to load data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  const emails = Array.from(new Set(applications.map((app) => app.emailUsed)))
  const resumeTags = Array.from(new Set(applications.map((app) => app.resumeTag)))

  const addApplication = useCallback(
    async (input: ApplicationInput) => {
      const id = `app_${Date.now()}_${Math.random()}`
      const now = new Date().toISOString()

      const app: Application = {
        id,
        company: input.company,
        jobTitle: input.jobTitle,
        jobId: input.jobId,
        jobDescription: input.jobDescription,
        appliedDate: input.appliedDate,
        emailUsed: input.emailUsed,
        resumeTag: input.resumeTag,
        hasReferral: input.hasReferral,
        referrerName: input.referrerName,
        referrerContact: input.referrerContact,
        status: input.status || 'applied',
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
      }

      await db.applications.add(app)

      // Create initial status history
      await db.statusHistory.add({
        applicationId: id,
        status: app.status,
        note: 'Application created',
        changedAt: now,
      })

      setApplications((prev) => [...prev, app])
    },
    [],
  )

  const updateApplication = useCallback(
    async (id: string, input: ApplicationInput) => {
      const now = new Date().toISOString()
      const previous = applications.find((app) => app.id === id)
      const updated: Application = {
        id,
        company: input.company,
        jobTitle: input.jobTitle,
        jobId: input.jobId,
        jobDescription: input.jobDescription,
        appliedDate: input.appliedDate,
        emailUsed: input.emailUsed,
        resumeTag: input.resumeTag,
        hasReferral: input.hasReferral,
        referrerName: input.referrerName,
        referrerContact: input.referrerContact,
        status: previous?.status || 'applied',
        notes: input.notes,
        createdAt: previous?.createdAt || now,
        updatedAt: now,
      }

      await db.applications.update(id, updated)
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updated : app)),
      )
    },
    [applications],
  )

  const updateStatus = useCallback(
    async (id: string, newStatus: ApplicationStatus, note?: string) => {
      const now = new Date().toISOString()

      // Update application
      await db.applications.update(id, { status: newStatus, updatedAt: now })

      // Add status history entry
      await db.statusHistory.add({
        applicationId: id,
        status: newStatus,
        note: note || '',
        changedAt: now,
      })

      setApplications((prev) =>
        prev.map((app) =>
          app.id === id ? { ...app, status: newStatus, updatedAt: now } : app,
        ),
      )

      // Reload status history
      const histories = await db.statusHistory.toArray()
      const historyMap = new Map<string, StatusHistoryEntry[]>()
      histories.forEach((h) => {
        if (!historyMap.has(h.applicationId)) {
          historyMap.set(h.applicationId, [])
        }
        historyMap.get(h.applicationId)!.push({ ...h, id: String(h.id) })
      })
      setStatusHistories(historyMap)
    },
    [],
  )

  const deleteApplication = useCallback(async (id: string) => {
    await db.applications.delete(id)
    await db.statusHistory.where('applicationId').equals(id).delete()
    await db.interviewNotes.where('applicationId').equals(id).delete()
    await db.nextActions.where('applicationId').equals(id).delete()

    setApplications((prev) => prev.filter((app) => app.id !== id))
    setStatusHistories((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
    setInterviewNotes((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
    setNextActions((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }, [])

  const addInterviewNote = useCallback(
    async (applicationId: string, note: Omit<InterviewNoteEntry, 'id'>) => {
      const result = await db.interviewNotes.add({ ...note, applicationId } as any)
      setInterviewNotes((prev) => {
        const next = new Map(prev)
        const notes = next.get(applicationId) || []
        next.set(applicationId, [...notes, { ...note, applicationId, id: String(result) }])
        return next
      })
    },
    [],
  )

  const updateInterviewNote = useCallback(
    async (noteId: string, updates: Partial<InterviewNoteEntry>) => {
      const { id: _id, ...rest } = updates
      await db.interviewNotes.update(Number(noteId), rest)
      // Reload all notes
      const notes = await db.interviewNotes.toArray()
      const notesMap = new Map<string, InterviewNoteEntry[]>()
      notes.forEach((n) => {
        if (!notesMap.has(n.applicationId)) {
          notesMap.set(n.applicationId, [])
        }
        notesMap.get(n.applicationId)!.push({ ...n, id: String(n.id) })
      })
      setInterviewNotes(notesMap)
    },
    [],
  )

  const deleteInterviewNote = useCallback(async (noteId: string) => {
    await db.interviewNotes.delete(Number(noteId))
    // Reload all notes
    const notes = await db.interviewNotes.toArray()
    const notesMap = new Map<string, InterviewNoteEntry[]>()
    notes.forEach((n) => {
      if (!notesMap.has(n.applicationId)) {
        notesMap.set(n.applicationId, [])
      }
      notesMap.get(n.applicationId)!.push({ ...n, id: String(n.id) })
    })
    setInterviewNotes(notesMap)
  }, [])

  const addNextAction = useCallback(
    async (applicationId: string, action: Omit<NextActionEntry, 'id'>) => {
      const result = await db.nextActions.add({ ...action, applicationId } as any)
      setNextActions((prev) => {
        const next = new Map(prev)
        const actions = next.get(applicationId) || []
        next.set(applicationId, [...actions, { ...action, applicationId, id: String(result) }])
        return next
      })
    },
    [],
  )

  const updateNextAction = useCallback(
    async (actionId: string, updates: Partial<NextActionEntry>) => {
      const { id: _id, ...rest } = updates
      await db.nextActions.update(Number(actionId), rest)
      // Reload all actions
      const actions = await db.nextActions.toArray()
      const actionsMap = new Map<string, NextActionEntry[]>()
      actions.forEach((a) => {
        if (!actionsMap.has(a.applicationId)) {
          actionsMap.set(a.applicationId, [])
        }
        actionsMap.get(a.applicationId)!.push({ ...a, id: String(a.id) })
      })
      setNextActions(actionsMap)
    },
    [],
  )

  const deleteNextAction = useCallback(async (actionId: string) => {
    await db.nextActions.delete(Number(actionId))
    // Reload all actions
    const actions = await db.nextActions.toArray()
    const actionsMap = new Map<string, NextActionEntry[]>()
    actions.forEach((a) => {
      if (!actionsMap.has(a.applicationId)) {
        actionsMap.set(a.applicationId, [])
      }
      actionsMap.get(a.applicationId)!.push({ ...a, id: String(a.id) })
    })
    setNextActions(actionsMap)
  }, [])

  return {
    applications,
    statusHistories,
    interviewNotes,
    nextActions,
    emails,
    resumeTags,
    isLoading,
    addApplication,
    updateApplication,
    updateStatus,
    deleteApplication,
    addInterviewNote,
    updateInterviewNote,
    deleteInterviewNote,
    addNextAction,
    updateNextAction,
    deleteNextAction,
  }
}
