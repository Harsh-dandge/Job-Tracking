import type { JobFeedAdapter, JobListing } from '../types.js'
import { isoDate, locationFrom, safeApplyUrl, text } from '../utils.js'

interface ArbeitnowJob extends Record<string, unknown> {
  slug?: string
  title?: string
  company_name?: string
  location?: string
  description?: string
  url?: string
  created_at?: string
  remote?: boolean
  tags?: string[]
}

export const arbeitnowAdapter: JobFeedAdapter = {
  name: 'Arbeitnow',
  async fetch({ query }) {
    const response = await fetch('https://www.arbeitnow.com/api/job-board-api', { signal: AbortSignal.timeout(12_000) })
    if (!response.ok) throw new Error(`Arbeitnow returned ${response.status}`)
    const payload = await response.json() as { data?: ArbeitnowJob[] }
    const now = new Date().toISOString()
    return (payload.data ?? []).flatMap((item): JobListing[] => {
      const applyUrl = safeApplyUrl(item.url)
      if (!applyUrl || !item.slug || !item.title) return []
      return [{
        id: `arbeitnow:${item.slug}`, externalId: item.slug, source: 'Arbeitnow',
        title: text(item.title), company: text(item.company_name) || 'Unknown company',
        location: locationFrom(item.location, Boolean(item.remote)), description: text(item.description),
        applyUrl, postedAt: isoDate(item.created_at ?? now),
        tags: Array.isArray(item.tags) ? item.tags.map(text).filter(Boolean) : [], refreshedAt: now,
      }]
    }).filter((job) => !query || `${job.title} ${job.description} ${job.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  },
}
