export type ApplicationStatus =
  | 'applied'
  | 'interview'
  | 'offered'
  | 'rejected'
  | 'withdrawn'

export type InterviewTemplate = 'behavioral' | 'technical' | 'system-design' | 'general'

export interface Application {
  id: string
  company: string
  jobTitle: string
  jobId?: string
  jobDescription?: string
  appliedDate: string
  emailUsed: string
  resumeTag: string
  hasReferral: boolean
  referrerName?: string
  referrerContact?: string
  status: ApplicationStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface StatusHistoryEntry {
  id?: string
  applicationId: string
  status: ApplicationStatus
  note?: string
  changedAt: string
}

export interface InterviewNoteEntry {
  id?: string
  applicationId: string
  interviewerName?: string
  rating?: number
  notes: string
  date: string
  template?: InterviewTemplate
  attachmentPath?: string
}

export interface NextActionEntry {
  id?: string
  applicationId: string
  actionType: 'follow-up' | 'interview-prep' | 'other'
  description?: string
  dueDate: string
  completed: boolean
  completedDate?: string
}

export type View = 'dashboard' | 'applications' | 'discover' | 'add'

export const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offered', label: 'Offered' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

export const INTERVIEW_TEMPLATES: { value: InterviewTemplate; label: string }[] = [
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'technical', label: 'Technical' },
  { value: 'system-design', label: 'System Design' },
  { value: 'general', label: 'General' },
]

export const NEXT_ACTION_TYPES: { value: string; label: string }[] = [
  { value: 'follow-up', label: 'Send Follow-up Email' },
  { value: 'interview-prep', label: 'Interview Preparation' },
  { value: 'other', label: 'Other' },
]

export interface StoredData {
  applications: Application[]
  demoIds: string[]
}
