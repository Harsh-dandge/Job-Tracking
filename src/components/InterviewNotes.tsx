import { Trash2, Plus, Star } from 'lucide-react'
import { useState } from 'react'
import type { InterviewNoteEntry, InterviewTemplate } from '../types'
import { INTERVIEW_TEMPLATES } from '../types'
import { formatDistanceToNow } from 'date-fns'

interface InterviewNotesProps {
  applicationId: string
  notes: InterviewNoteEntry[]
  onAddNote: (note: Omit<InterviewNoteEntry, 'applicationId' | 'id'>) => Promise<void>
  onDeleteNote: (noteId: string) => Promise<void>
  isLoading?: boolean
}

const TEMPLATE_PROMPTS: Record<InterviewTemplate, string> = {
  behavioral:
    'Example: Tell me about a time you overcame a challenge at work. What was the situation, action, and result?',
  technical:
    'Example: Explain your approach to solving technical problems. What was asked, how did you solve it?',
  'system-design':
    'Example: Describe the system design problem discussed. What were the key requirements and constraints?',
  general:
    'Example: What were the key takeaways? What do you need to follow up on?',
}

export function InterviewNotes({
  applicationId,
  notes,
  onAddNote,
  onDeleteNote,
  isLoading = false,
}: InterviewNotesProps) {
  const [showForm, setShowForm] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<InterviewTemplate>(
    'general',
  )
  const [interviewerName, setInterviewerName] = useState('')
  const [rating, setRating] = useState<number>(3)
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setIsSubmitting(true)
    try {
      await onAddNote({
        interviewerName: interviewerName || undefined,
        rating: rating || undefined,
        notes: content,
        date: new Date().toISOString().split('T')[0],
        template: selectedTemplate,
      })
      setContent('')
      setInterviewerName('')
      setRating(3)
      setSelectedTemplate('general')
      setShowForm(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (noteId: string) => {
    setIsSubmitting(true)
    try {
      await onDeleteNote(noteId)
      setPendingDelete(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const sorted = [...notes].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
          📝 Interview notes
        </h3>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-md bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40"
        >
          <Plus size={14} className="mb-0.5 mr-1 inline" />
          Add note
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-4"
        >
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Interview template
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value as InterviewTemplate)}
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
            >
              {INTERVIEW_TEMPLATES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              💡 {TEMPLATE_PROMPTS[selectedTemplate]}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Interviewer name (optional)
              </label>
              <input
                type="text"
                value={interviewerName}
                onChange={(e) => setInterviewerName(e.target.value)}
                placeholder="e.g., Jane Doe"
                className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Rating (1-5)
              </label>
              <div className="mt-1 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-1 ${
                      star <= rating ? 'text-yellow-500' : 'text-zinc-300 dark:text-zinc-600'
                    }`}
                  >
                    <Star size={18} fill="currentColor" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Notes
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Capture what was discussed, your answers, and key takeaways..."
              className="mt-1 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30"
              rows={4}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoading || !content.trim()}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save note'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {sorted.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No interview notes yet</p>
        ) : (
          sorted.map((note, index) => (
            <div
              key={note.id ?? `legacy-${applicationId}-${note.date}-${index}`}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {INTERVIEW_TEMPLATES.find(
                      (t) => t.value === note.template,
                    )?.label || 'General'}{' '}
                    interview
                  </p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                    {note.interviewerName && (
                      <span>Interviewer: {note.interviewerName}</span>
                    )}
                    {note.rating && (
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: note.rating }).map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            fill="currentColor"
                            className="text-yellow-500"
                          />
                        ))}
                        {' · '}
                        {note.rating}/5
                      </span>
                    )}
                    <span>
                      {formatDistanceToNow(new Date(note.date), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => note.id && setPendingDelete(note.id)}
                  className="rounded-md p-1 text-zinc-400 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600"
                  aria-label="Delete note"
                  disabled={!note.id}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{note.notes}</p>

              {note.id && pendingDelete === note.id && (
                <div className="mt-2 flex justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingDelete(null)}
                    className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => note.id && handleDelete(note.id)}
                    disabled={isSubmitting || !note.id}
                    className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    {isSubmitting ? 'Deleting...' : 'Confirm delete'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
