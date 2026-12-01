import type { JobFeedAdapter, JobListing } from '../types.js'
import { isoDate, safeApplyUrl, text } from '../utils.js'

interface AdzunaJob extends Record<string, unknown> {
  id?: string | number
  title?: string
  company?: { display_name?: string }
  location?: { display_name?: string }
  description?: string
  redirect_url?: string
  created?: string
  latitude?: number
  longitude?: number
  salary_min?: number
  salary_max?: number
  contract_type?: string
}

export const adzunaAdapter: JobFeedAdapter = {
  name: 'Adzuna',
  async fetch({ query, city }) {
    const appId = process.env.ADZUNA_APP_ID
    const appKey = process.env.ADZUNA_APP_KEY
    if (!appId || !appKey) return []
    const country = (process.env.ADZUNA_COUNTRY ?? 'in').toLowerCase()
    const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`)
    url.search = new URLSearchParams({
      app_id: appId, app_key: appKey, results_per_page: '50', what: query || 'software engineer',
      ...(city ? { where: city } : {}), 'content-type': 'application/json',
    }).toString()
    const response = await fetch(url, { signal: AbortSignal.timeout(12_000) })
    if (!response.ok) throw new Error(`Adzuna returned ${response.status}`)
    const payload = await response.json() as { results?: AdzunaJob[] }
    const now = new Date().toISOString()
    return (payload.results ?? []).flatMap((item): JobListing[] => {
      const applyUrl = safeApplyUrl(item.redirect_url)
      if (!applyUrl || !item.id || !item.title) return []
      const label = text(item.location?.display_name)
      const [cityName, ...countryParts] = label.split(',').map((part) => part.trim())
      return [{
        id: `adzuna:${item.id}`, externalId: String(item.id), source: 'Adzuna',
        title: text(item.title), company: text(item.company?.display_name) || 'Unknown company',
        location: { city: cityName || undefined, country: countryParts.at(-1), lat: Number(item.latitude) || undefined, lng: Number(item.longitude) || undefined, remote: false },
        description: text(item.description), applyUrl,
        postedAt: isoDate(item.created ?? now),
        salaryRange: item.salary_min || item.salary_max ? { min: Number(item.salary_min) || undefined, max: Number(item.salary_max) || undefined, currency: country.toUpperCase() } : undefined,
        tags: [text(item.contract_type)].filter(Boolean), refreshedAt: now,
      }]
    })
  },
}
