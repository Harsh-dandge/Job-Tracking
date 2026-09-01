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
          historyMap.get(h.applicationId)!.push(h)
        })
        setStatusHistories(historyMap)

        // Load interview notes
        const notes = await db.interviewNotes.toArray()
        const notesMap = new Map<string, InterviewNoteEntry[]>()
        notes.forEach((n) => {
          if (!notesMap.has(n.applicationId)) {
            notesMap.set(n.applicationId, [])
          }
          notesMap.get(n.applicationId)!.push(n)
        })
        setInterviewNotes(notesMap)

        // Load next actions
        const actions = await db.nextActions.toArray()
        const actionsMap = new Map<string, NextActionEntry[]>()
        actions.forEach((a) => {
          if (!actionsMap.has(a.applicationId)) {
            actionsMap.set(a.applicationId, [])
          }
          actionsMap.get(a.applicationId)!.push(a)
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
    async (values: ApplicationFormValues) => {
      const id = `app_${Date.now()}_${Math.random()}`
      const now = new Date().toISOString()

      const app: Application = {
        id,
        company: values.company,
        jobTitle: values.jobTitle,
        jobId: values.jobId,
        jobDescription: values.jobDescription,
        appliedDate: values.appliedDate,
        emailUsed: values.emailUsed,
        resumeTag: values.resumeTag,
        hasReferral: values.hasReferral,
        referrerName: values.referrerName,
        referrerContact: values.referrerContact,
        status: 'applied',
        notes: values.notes,
        createdAt: now,
        updatedAt: now,
      }

      await db.applications.add(app)

      // Create initial status history
      await db.statusHistory.add({
        applicationId: id,
        status: 'applied',
        note: 'Application created',
        changedAt: now,
      })

      setApplications((prev) => [...prev, app])
    },
    [],
  )

  const updateApplication = useCallback(
    async (id: string, values: ApplicationFormValues) => {
      const now = new Date().toISOString()
      const updated: Application = {
        id,
        company: values.company,
        jobTitle: values.jobTitle,
        jobId: values.jobId,
        jobDescription: values.jobDescription,
        appliedDate: values.appliedDate,
        emailUsed: values.emailUsed,
        resumeTag: values.resumeTag,
        hasReferral: values.hasReferral,
        referrerName: values.referrerName,
        referrerContact: values.referrerContact,
        status: (
          applications.find((app) => app.id === id)?.status || 'applied'
        ) as ApplicationStatus,
        notes: values.notes,
        createdAt: applications.find((app) => app.id === id)?.createdAt || now,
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
        historyMap.get(h.applicationId)!.push(h)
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
    async (applicationId: string, note: InterviewNoteEntry) => {
      const result = await db.interviewNotes.add(note as any)
      setInterviewNotes((prev) => {
        const next = new Map(prev)
        const notes = next.get(applicationId) || []
        next.set(applicationId, [...notes, { ...note, id: result }])
        return next
      })
    },
    [],
  )

  const updateInterviewNote = useCallback(
    async (noteId: number, updates: Partial<InterviewNoteEntry>) => {
      await db.interviewNotes.update(noteId, updates)
      // Reload all notes
      const notes = await db.interviewNotes.toArray()
      const notesMap = new Map<string, InterviewNoteEntry[]>()
      notes.forEach((n) => {
        if (!notesMap.has(n.applicationId)) {
          notesMap.set(n.applicationId, [])
        }
        notesMap.get(n.applicationId)!.push(n)
      })
      setInterviewNotes(notesMap)
    },
    [],
  )

  const deleteInterviewNote = useCallback(async (noteId: number) => {
    await db.interviewNotes.delete(noteId)
    // Reload all notes
    const notes = await db.interviewNotes.toArray()
    const notesMap = new Map<string, InterviewNoteEntry[]>()
    notes.forEach((n) => {
      if (!notesMap.has(n.applicationId)) {
        notesMap.set(n.applicationId, [])
      }
      notesMap.get(n.applicationId)!.push(n)
    })
    setInterviewNotes(notesMap)
  }, [])

  const addNextAction = useCallback(
    async (applicationId: string, action: NextActionEntry) => {
      const result = await db.nextActions.add(action as any)
      setNextActions((prev) => {
        const next = new Map(prev)
        const actions = next.get(applicationId) || []
        next.set(applicationId, [...actions, { ...action, id: result }])
        return next
      })
    },
    [],
  )

  const updateNextAction = useCallback(
    async (actionId: number, updates: Partial<NextActionEntry>) => {
      await db.nextActions.update(actionId, updates)
      // Reload all actions
      const actions = await db.nextActions.toArray()
      const actionsMap = new Map<string, NextActionEntry[]>()
      actions.forEach((a) => {
        if (!actionsMap.has(a.applicationId)) {
          actionsMap.set(a.applicationId, [])
        }
        actionsMap.get(a.applicationId)!.push(a)
      })
      setNextActions(actionsMap)
    },
    [],
  )

  const deleteNextAction = useCallback(async (actionId: number) => {
    await db.nextActions.delete(actionId)
    // Reload all actions
    const actions = await db.nextActions.toArray()
    const actionsMap = new Map<string, NextActionEntry[]>()
    actions.forEach((a) => {
      if (!actionsMap.has(a.applicationId)) {
        actionsMap.set(a.applicationId, [])
      }
      actionsMap.get(a.applicationId)!.push(a)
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
