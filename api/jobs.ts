import { adzunaAdapter } from '../services/jobFeed/adapters/adzunaAdapter.js'
import { arbeitnowAdapter } from '../services/jobFeed/adapters/arbeitnowAdapter.js'
import { remoteOkAdapter } from '../services/jobFeed/adapters/remoteOkAdapter.js'
import type { JobListing } from '../services/jobFeed/types.js'
import { haversineKm, matchesQuery } from '../services/jobFeed/utils.js'

interface ApiRequest {
  method?: string
  query: Record<string, string | string[] | undefined>
}

interface ApiResponse {
  setHeader(name: string, value: string): void
  status(code: number): ApiResponse
  json(body: unknown): void
}

function queryValue(value: string | string[] | undefined, maxLength = 120): string {
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' ? first.trim().slice(0, maxLength) : ''
}

function numericValue(value: string | string[] | undefined): number | undefined {
  const raw = queryValue(value)
  if (!raw) return undefined
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET for job searches.' })

  const query = queryValue(req.query.query)
  const city = queryValue(req.query.city) || undefined
  const lat = numericValue(req.query.lat)
  const lng = numericValue(req.query.lng)
  const radiusKm = numericValue(req.query.radiusKm)
  const limit = numericValue(req.query.limit) ?? 50

  if ((lat === undefined) !== (lng === undefined) || (lat !== undefined && (Math.abs(lat) > 90 || Math.abs(lng!) > 180))) {
    return res.status(400).json({ error: 'Provide valid latitude and longitude together.' })
  }
  if (lat !== undefined && (!Number.isFinite(lat) || !Number.isFinite(lng))) {
    return res.status(400).json({ error: 'Provide valid latitude and longitude together.' })
  }
  if (radiusKm !== undefined && (!Number.isFinite(radiusKm) || radiusKm < 1 || radiusKm > 500)) {
    return res.status(400).json({ error: 'radiusKm must be between 1 and 500.' })
  }
  if (!Number.isFinite(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'limit must be between 1 and 100.' })
  }

  const startedAt = new Date().toISOString()
  const feeds = [
    { adapter: remoteOkAdapter, query: { query: '' } },
    { adapter: arbeitnowAdapter, query: { query: '' } },
    ...(query && process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY
      ? [{ adapter: adzunaAdapter, query: { query, city } }]
      : []),
  ]
  const results = await Promise.all(feeds.map(async ({ adapter, query: search }) => {
    try {
      return { source: adapter.name, jobs: await adapter.fetch(search), error: undefined }
    } catch (cause) {
      return { source: adapter.name, jobs: [] as JobListing[], error: `${adapter.name}: ${cause instanceof Error ? cause.message : 'request failed'}` }
    }
  }))

  const freshJobs = results.flatMap((result) => result.jobs)
  const jobs = freshJobs.filter((job) => matchesQuery(job, query, city)).map((job): JobListing & { distanceKm?: number } => {
    if (lat === undefined || lng === undefined || job.location.lat === undefined || job.location.lng === undefined) return job
    return { ...job, distanceKm: haversineKm(lat, lng, job.location.lat, job.location.lng) }
  }).filter((job) => radiusKm === undefined || job.location.remote || (job.distanceKm !== undefined && job.distanceKm <= radiusKm))

  if (lat !== undefined && lng !== undefined) {
    jobs.sort((a, b) => (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY))
  } else {
    jobs.sort((a, b) => b.postedAt.localeCompare(a.postedAt))
  }

  return res.status(200).json({
    jobs: jobs.slice(0, limit),
    meta: {
      sources: results.filter((result) => !result.error).map((result) => result.source),
      lastRefreshedAt: startedAt,
      errors: results.flatMap((result) => result.error ? [result.error] : []),
    },
  })
}
