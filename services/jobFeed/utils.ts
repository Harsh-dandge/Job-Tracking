import type { JobListing } from './types.js'

export function safeApplyUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined
  } catch {
    return undefined
  }
}

export function text(value: unknown): string {
  return typeof value === 'string' ? value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : ''
}

export function isoDate(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') {
    const normalized = typeof value === 'number' && value > 0 && value < 1_000_000_000_000 ? value * 1000 : value
    const parsed = new Date(normalized)
    if (Number.isFinite(parsed.getTime())) return parsed.toISOString()
  }
  return new Date().toISOString()
}

export function locationFrom(value: unknown, remote = false): JobListing['location'] {
  const label = text(value)
  const parts = label.split(',').map((part) => part.trim()).filter(Boolean)
  return { city: parts[0], country: parts.length > 1 ? parts.at(-1) : undefined, remote }
}

export function matchesQuery(job: JobListing, query: string, city?: string): boolean {
  const haystack = `${job.title} ${job.company} ${job.description} ${job.tags.join(' ')}`.toLowerCase()
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length && !terms.every((term) => haystack.includes(term))) return false
  return !city || job.location.city?.toLowerCase().includes(city.toLowerCase()) === true ||
    job.location.country?.toLowerCase().includes(city.toLowerCase()) === true || job.location.remote
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const radians = (degree: number) => degree * Math.PI / 180
  const dLat = radians(lat2 - lat1)
  const dLng = radians(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
