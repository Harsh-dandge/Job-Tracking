import type { JobFeedAdapter, JobListing } from '../types.js'
import { isoDate, locationFrom, safeApplyUrl, text } from '../utils.js'

interface RemoteOkJob extends Record<string, unknown> {
  id?: string | number
  position?: string
  company?: string
  location?: string
  description?: string
  url?: string
  date?: string
  tags?: string[]
  salary_min?: number
  salary_max?: number
}

export const remoteOkAdapter: JobFeedAdapter = {
  name: 'Remote OK',
  async fetch({ query }) {
    const response = await fetch('https://remoteok.com/api', {
      headers: { 'User-Agent': 'JobTracker/1.0 (job discovery; contact: support@jobtracker.app)' },
      signal: AbortSignal.timeout(12_000),
    })
    if (!response.ok) throw new Error(`Remote OK returned ${response.status}`)
    const payload = await response.json() as (RemoteOkJob | unknown)[]
    const now = new Date().toISOString()
    return payload.slice(1).flatMap((raw): JobListing[] => {
      if (!raw || typeof raw !== 'object') return []
      const item = raw as RemoteOkJob
      const applyUrl = safeApplyUrl(item.url)
      if (!applyUrl || !item.id || !item.position) return []
      return [{
        id: `remoteok:${item.id}`, externalId: String(item.id), source: 'Remote OK',
        title: text(item.position), company: text(item.company) || 'Unknown company',
        location: locationFrom(item.location || 'Remote', true), description: text(item.description),
        applyUrl, postedAt: isoDate(item.date ?? now),
        salaryRange: item.salary_min || item.salary_max ? { min: Number(item.salary_min) || undefined, max: Number(item.salary_max) || undefined, currency: 'USD' } : undefined,
        tags: Array.isArray(item.tags) ? item.tags.map(text).filter(Boolean) : [], refreshedAt: now,
      }]
    }).filter((job) => !query || `${job.title} ${job.description} ${job.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  },
}
