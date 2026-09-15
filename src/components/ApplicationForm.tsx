import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import type { Application, ApplicationStatus } from '../types'
import { STATUS_OPTIONS } from '../types'

export type ApplicationFormValues = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

interface ApplicationFormProps {
  initial?: Application | null
  knownEmails: string[]
  knownResumeTags: string[]
  onSubmit: (values: ApplicationFormValues) => void
  onCancel: () => void
}

type FieldErrors = Partial<Record<keyof ApplicationFormValues, string>>

function todayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function emptyValues(): ApplicationFormValues {
  return {
    company: '',
    jobTitle: '',
    jobId: '',
    appliedDate: todayIsoDate(),
    emailUsed: '',
    resumeTag: '',
    hasReferral: false,
    referrerName: '',
    status: 'applied',
    notes: '',
  }
}

function fromApplication(app: Application): ApplicationFormValues {
  return {
    company: app.company,
    jobTitle: app.jobTitle,
    jobId: app.jobId ?? '',
    appliedDate: app.appliedDate,
    emailUsed: app.emailUsed,
    resumeTag: app.resumeTag,
    hasReferral: app.hasReferral,
    referrerName: app.referrerName ?? '',
    status: app.status,
    notes: app.notes ?? '',
  }
}

function normalize(values: ApplicationFormValues): ApplicationFormValues {
  const jobId = values.jobId?.trim() ?? ''
  const referrerName = values.referrerName?.trim() ?? ''
  const notes = values.notes?.trim() ?? ''
  return {
    company: values.company.trim(),
    jobTitle: values.jobTitle.trim(),
    jobId: jobId || '',
    appliedDate: values.appliedDate,
    emailUsed: values.emailUsed.trim(),
    resumeTag: values.resumeTag.trim(),
    hasReferral: values.hasReferral,
    referrerName: values.hasReferral && referrerName ? referrerName : '',
    status: values.status,
    notes: notes || '',
  }
}

function validate(values: ApplicationFormValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.company.trim()) errors.company = 'Company is required.'
  if (!values.jobTitle.trim()) errors.jobTitle = 'Job title is required.'
  if (!values.appliedDate) errors.appliedDate = 'Applied date is required.'
  if (!values.emailUsed.trim()) errors.emailUsed = 'Email used is required.'
  if (!values.resumeTag.trim()) errors.resumeTag = 'Resume tag is required.'
  return errors
}

export function ApplicationForm({
  initial,
  knownEmails,
  knownResumeTags,
  onSubmit,
  onCancel,
}: ApplicationFormProps) {
  const [values, setValues] = useState<ApplicationFormValues>(() =>
    initial ? fromApplication(initial) : emptyValues(),
  )
  const [errors, setErrors] = useState<FieldErrors>({})

  useEffect(() => {
    setValues(initial ? fromApplication(initial) : emptyValues())
    setErrors({})
  }, [initial])

  const emailOptions = useMemo(() => {
    const extra = values.emailUsed.trim()
    const set = new Set(knownEmails)
    if (extra) set.add(extra)
    return [...set]
  }, [knownEmails, values.emailUsed])

  const tagOptions = useMemo(() => {
    const extra = values.resumeTag.trim()
    const set = new Set(knownResumeTags)
    if (extra) set.add(extra)
    return [...set]
  }, [knownResumeTags, values.resumeTag])

  function update<K extends keyof ApplicationFormValues>(key: K, value: ApplicationFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(normalize(values))
  }

  const isEdit = Boolean(initial)

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-2xl rounded-[14px] border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Company"
          required
          error={errors.company}
          htmlFor="company"
        >
          <input
            id="company"
            value={values.company}
            onChange={(event) => update('company', event.target.value)}
            className={inputClass(errors.company)}
            autoComplete="organization"
          />
        </Field>

        <Field
          label="Job title"
          required
          error={errors.jobTitle}
          htmlFor="jobTitle"
        >
          <input
            id="jobTitle"
            value={values.jobTitle}
            onChange={(event) => update('jobTitle', event.target.value)}
            className={inputClass(errors.jobTitle)}
          />
        </Field>

        <Field label="Job ID" htmlFor="jobId">
          <input
            id="jobId"
            value={values.jobId ?? ''}
            onChange={(event) => update('jobId', event.target.value)}
            className={inputClass()}
          />
        </Field>

        <Field
          label="Applied date"
          required
          error={errors.appliedDate}
          htmlFor="appliedDate"
        >
          <input
            id="appliedDate"
            type="date"
            value={values.appliedDate}
            onChange={(event) => update('appliedDate', event.target.value)}
            className={inputClass(errors.appliedDate)}
          />
        </Field>

        <Field
          label="Email used"
          required
          error={errors.emailUsed}
          htmlFor="emailUsed"
        >
          <input
            id="emailUsed"
            type="email"
            list="known-emails"
            value={values.emailUsed}
            onChange={(event) => update('emailUsed', event.target.value)}
            className={inputClass(errors.emailUsed)}
            autoComplete="off"
          />
          <datalist id="known-emails">
            {emailOptions.map((email) => (
              <option key={email} value={email} />
            ))}
          </datalist>
        </Field>

        <Field
          label="Resume tag"
          required
          error={errors.resumeTag}
          htmlFor="resumeTag"
        >
          <input
            id="resumeTag"
            list="known-resume-tags"
            value={values.resumeTag}
            onChange={(event) => update('resumeTag', event.target.value)}
            className={inputClass(errors.resumeTag)}
            autoComplete="off"
          />
          <datalist id="known-resume-tags">
            {tagOptions.map((tag) => (
              <option key={tag} value={tag} />
            ))}
          </datalist>
        </Field>

        <Field label="Status" htmlFor="status">
          <select
            id="status"
            value={values.status}
            onChange={(event) =>
              update('status', event.target.value as ApplicationStatus)
            }
            className={inputClass()}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-5">
        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={values.hasReferral}
            onChange={(event) => update('hasReferral', event.target.checked)}
            className="size-4 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500"
          />
          I had a referral
        </label>
        {values.hasReferral && (
          <div className="mt-3 max-w-md">
            <Field label="Referrer name" htmlFor="referrerName">
              <input
                id="referrerName"
                value={values.referrerName ?? ''}
                onChange={(event) => update('referrerName', event.target.value)}
                className={inputClass()}
              />
            </Field>
          </div>
        )}
      </div>

      <div className="mt-5">
        <Field label="Notes" htmlFor="notes">
          <textarea
            id="notes"
            rows={4}
            value={values.notes ?? ''}
            onChange={(event) => update('notes', event.target.value)}
            className={`${inputClass()} resize-y`}
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-transform hover:scale-[1.02]"
        >
          {isEdit ? 'Save changes' : 'Add application'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  error?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function inputClass(error?: string): string {
  return `w-full rounded-lg border px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 ${
    error
      ? 'border-red-300 focus:border-red-500 focus:ring-red-100 dark:text-zinc-100 dark:placeholder:text-zinc-400 dark:bg-zinc-800 dark:border-red-500/40 dark:focus:ring-red-900/30'
      : 'border-zinc-200 focus:border-blue-500 focus:ring-blue-100 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 dark:focus:border-blue-500 dark:focus:ring-blue-900/30'
  }`
}
