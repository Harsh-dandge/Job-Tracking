import { adzunaAdapter } from './adapters/adzunaAdapter.js'
import { arbeitnowAdapter } from './adapters/arbeitnowAdapter.js'
import { remoteOkAdapter } from './adapters/remoteOkAdapter.js'
import type { JobFeedAdapter, JobListing } from './types.js'
import { getJobs, latestRefresh, upsertJobs } from './store.js'
import { haversineKm, matchesQuery } from './utils.js'

const adapters: JobFeedAdapter[] = [remoteOkAdapter, arbeitnowAdapter, adzunaAdapter]
const cacheTtlMs = Number(process.env.JOB_FEED_CACHE_TTL_MS ?? 15 * 60 * 1000)
const lastRequest = new Map<string, number>()
const adzunaQueryRefreshAt = new Map<string, number>()
const pendingAdzunaQueries = new Map<string, Promise<void>>()
let refreshPromise: Promise<{ sources: string[]; errors: string[] }> | undefined

async function fetchWithBackoff(adapter: JobFeedAdapter, query: { query: string; city?: string }): Promise<JobListing[]> {
  const waitFor = 30_000 - (Date.now() - (lastRequest.get(adapter.name) ?? 0))
  if (waitFor > 0) await new Promise((resolve) => setTimeout(resolve, waitFor))
  lastRequest.set(adapter.name, Date.now())
  try {
    return await adapter.fetch(query)
  } catch (firstError) {
    await new Promise((resolve) => setTimeout(resolve, 1_000))
    lastRequest.set(adapter.name, Date.now())
    try {
      return await adapter.fetch(query)
    } catch {
      throw firstError
    }
  }
}

export async function refreshJobs(query = '', city?: string) {
  if (refreshPromise) return refreshPromise
  refreshPromise = (async () => {
    const refreshed: string[] = []
    const errors: string[] = []
    const activeAdapters = adapters.filter((adapter) => adapter !== adzunaAdapter)
    const results = await Promise.all(activeAdapters.map(async (adapter) => {
      try {
        const jobs = await fetchWithBackoff(adapter, { query, city })
        upsertJobs(jobs)
        refreshed.push(adapter.name)
      } catch (error) {
        errors.push(`${adapter.name}: ${error instanceof Error ? error.message : 'request failed'}`)
      }
    }))
    void results
    return { sources: refreshed, errors }
  })().finally(() => { refreshPromise = undefined })
  return refreshPromise
}

async function refreshAdzunaQuery(query: string, city?: string): Promise<void> {
  const normalizedQuery = query.trim()
  if (!normalizedQuery || !process.env.ADZUNA_APP_ID || !process.env.ADZUNA_APP_KEY) return
  const key = `${normalizedQuery.toLowerCase()}|${city?.trim().toLowerCase() ?? ''}`
  if (Date.now() - (adzunaQueryRefreshAt.get(key) ?? 0) < cacheTtlMs) return
  const existing = pendingAdzunaQueries.get(key)
  if (existing) return existing

  const request = fetchWithBackoff(adzunaAdapter, { query: normalizedQuery, city })
    .then((jobs) => { upsertJobs(jobs); adzunaQueryRefreshAt.set(key, Date.now()) })
    .finally(() => { pendingAdzunaQueries.delete(key) })
  pendingAdzunaQueries.set(key, request)
  return request
}

export interface JobSearch {
  query: string
  city?: string
  lat?: number
  lng?: number
  radiusKm?: number
  limit?: number
}

export async function searchJobs(search: JobSearch) {
  const last = latestRefresh()
  const stale = !last || Date.now() - new Date(last).getTime() > cacheTtlMs
  let refresh: { sources: string[]; errors: string[] } | undefined
  if (stale) refresh = await refreshJobs(search.query, search.city)
  if (search.query.trim() && process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY) {
    try { await refreshAdzunaQuery(search.query, search.city) }
    catch (error) {
      refresh = { sources: refresh?.sources ?? [], errors: [...(refresh?.errors ?? []), `Adzuna: ${error instanceof Error ? error.message : 'request failed'}`] }
    }
  }

  const raw = getJobs().filter((job) => matchesQuery(job, search.query, search.city))
  const located: (JobListing & { distanceKm?: number })[] = raw.map((job): JobListing & { distanceKm?: number } => {
    if (search.lat === undefined || search.lng === undefined || job.location.lat === undefined || job.location.lng === undefined) return job
    return { ...job, distanceKm: haversineKm(search.lat, search.lng, job.location.lat, job.location.lng) }
  }).filter((job) => search.radiusKm === undefined || job.location.remote || (job.distanceKm !== undefined && job.distanceKm <= search.radiusKm!))
  if (search.lat !== undefined && search.lng !== undefined) located.sort((a, b) => (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY))
  located.sort((a, b) => {
    if (search.lat !== undefined && search.lng !== undefined) return (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY)
    return b.postedAt.localeCompare(a.postedAt)
  })
  return {
    jobs: located.slice(0, search.limit ?? 50),
    meta: { sources: adapters.filter((adapter) => adapter.name !== 'Adzuna' || (process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY)).map((adapter) => adapter.name), lastRefreshedAt: latestRefresh(), errors: refresh?.errors ?? [] },
  }
}
