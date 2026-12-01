import { FileText, Search, Upload } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { apiUrl, readApiJson } from '../lib/api'
import { openApplyLink } from '../lib/platform'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'

interface JobListing {
  id: string
  source: string
  title: string
  company: string
  location: { city?: string; country?: string; remote: boolean }
  description: string
  applyUrl: string
  postedAt: string
  salaryRange?: { min?: number; max?: number; currency?: string }
  tags: string[]
}

interface FeedResponse { jobs: JobListing[]; meta: { sources: string[]; lastRefreshedAt?: string; errors: string[] } }
interface ParsedResume {
  skills: string[]
  yearsExperience: number
  recentTitle: string
  education: string[]
  inferredRoles: string[]
}
interface SearchPoint { lat: number; lng: number }

function getMatch(job: JobListing, profile: ParsedResume | null) {
  if (!profile?.skills.length) return { score: undefined, skills: [] as string[] }
  const text = `${job.title} ${job.company} ${job.description} ${job.tags.join(' ')}`.toLowerCase()
  const skills = profile.skills.filter((skill) => skill.trim().length > 1 && text.includes(skill.toLowerCase().trim()))
  return { score: Math.round(skills.length / profile.skills.length * 100), skills }
}

function summarizeDescription(description: string): string[] {
  return description.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 45).slice(0, 3).map((sentence) => sentence.length > 190 ? `${sentence.slice(0, 187).trimEnd()}…` : sentence)
}

export function JobDiscovery({ userId }: { userId: string }) {
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState<JobListing[]>([])
  const [sources, setSources] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState<ParsedResume | null>(null)
  const [profileReviewed, setProfileReviewed] = useState(false)
  const [resumeBusy, setResumeBusy] = useState(false)
  const [resumeError, setResumeError] = useState('')
  const [city, setCity] = useState('')
  const [preciseLocation, setPreciseLocation] = useState<SearchPoint | null>(null)
  const [locationError, setLocationError] = useState('')
  const [radiusKm, setRadiusKm] = useState(25)

  useEffect(() => {
    let current = true
    void getDoc(doc(db, 'users', userId, 'profiles', 'resume')).then((snapshot) => {
      if (!current || !snapshot.exists()) return
      const saved = snapshot.data()
      setProfile(saved.profile as ParsedResume)
      setProfileReviewed(saved.reviewed === true)
    }).catch(() => {
      if (current) setResumeError('Could not load your saved resume profile. Check the Firestore rules and try again.')
    })
    return () => { current = false }
  }, [userId])

  const search = useCallback(async (term: string, searchCity = '', point: SearchPoint | null = null, radius = 25) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (term.trim()) params.set('query', term.trim())
      if (searchCity.trim()) params.set('city', searchCity.trim())
      if (point) {
        params.set('lat', String(point.lat))
        params.set('lng', String(point.lng))
        params.set('radiusKm', String(radius))
      }
      const response = await fetch(apiUrl(`/api/jobs?${params}`))
      const data = await readApiJson<FeedResponse | { error?: string }>(response)
      if (!response.ok) throw new Error('error' in data ? data.error : 'Could not load jobs.')
      setJobs((data as FeedResponse).jobs)
      setSources((data as FeedResponse).meta.sources)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load jobs. Start the discovery API and try again.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => { void search('', city, preciseLocation, radiusKm) }, 300)
    return () => window.clearTimeout(timer)
  }, [search, city, preciseLocation, radiusKm])

  function requestPreciseLocation() {
    setLocationError('')
    if (!Capacitor.isNativePlatform() && !navigator.geolocation) {
      setLocationError('Precise location is not available in this browser. You can still search by city.')
      return
    }
    const onPosition = (position: { coords: { latitude: number; longitude: number } }) => {
      const point = { lat: position.coords.latitude, lng: position.coords.longitude }
      setPreciseLocation(point)
      void search(query, city, point, radiusKm)
    }
    const onError = (cause: unknown) => {
      setPreciseLocation(null)
      const permissionDenied = typeof cause === 'object' && cause !== null && 'code' in cause && cause.code === 1
      setLocationError(permissionDenied
        ? 'Location access was declined. Search by city to keep using job discovery.'
        : 'Could not get your location. Search by city or try again.')
    }
    if (Capacitor.isNativePlatform()) {
      void Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }).then(onPosition).catch(onError)
    } else {
      navigator.geolocation.getCurrentPosition(onPosition, onError, { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 })
    }
  }

  async function parseResume(file?: File) {
    if (!file) return
    setResumeBusy(true)
    setResumeError('')
    try {
      const formData = new FormData()
      formData.append('resume', file)
      const token = await auth.currentUser?.getIdToken()
      if (!token) throw new Error('Sign in before uploading a resume.')
      const response = await fetch(apiUrl('/api/resume/parse'), { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData })
      const body = await readApiJson<{ profile?: ParsedResume; error?: string }>(response)
      if (!response.ok || !body.profile) throw new Error(body.error || 'Could not parse this resume.')
      setProfile(body.profile)
      setProfileReviewed(false)
    } catch (cause) {
      setResumeError(cause instanceof Error ? cause.message : 'Could not parse this resume.')
    } finally { setResumeBusy(false) }
  }

  function updateProfile<K extends keyof ParsedResume>(key: K, value: ParsedResume[K]) {
    setProfile((current) => current ? { ...current, [key]: value } : current)
    setProfileReviewed(false)
  }

  async function saveProfile() {
    if (!profile) return
    setResumeBusy(true)
    setResumeError('')
    try {
      await setDoc(doc(db, 'users', userId, 'profiles', 'resume'), {
        profile, reviewed: true, updatedAt: new Date().toISOString(),
      })
      setProfileReviewed(true)
    } catch {
      setResumeError('Could not save your profile. Check the Firestore rules and your connection.')
    } finally { setResumeBusy(false) }
  }

  const rankedJobs = useMemo(() => {
    const activeProfile = profileReviewed ? profile : null
    return [...jobs].map((job) => ({ job, match: getMatch(job, activeProfile) })).sort((a, b) => (b.match.score ?? 0) - (a.match.score ?? 0))
  }, [jobs, profile, profileReviewed])

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3"><FileText className="mt-0.5 text-blue-600" size={19}/><div><h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Resume match</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-zinc-500 dark:text-zinc-400">Upload a PDF or DOCX to extract skills and experience. The resume is sent to the configured Anthropic API for parsing, then discarded; only your reviewed profile is saved to your account.</p></div></div>
          <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
            <Upload size={15}/>{resumeBusy ? 'Processing…' : profile ? 'Replace resume' : 'Upload resume'}
            <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" disabled={resumeBusy} onChange={(event) => { void parseResume(event.target.files?.[0]); event.currentTarget.value = '' }}/>
          </label>
        </div>
        {profile && <div className="mt-4 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
          <div className="mb-3 flex items-center justify-between gap-2"><div><p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Review your profile</p><p className="text-xs text-zinc-500">Edit anything that was extracted incorrectly, then save to use it for matching.</p></div>{profileReviewed && <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">Reviewed and active</span>}</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-zinc-500">Most recent title<input value={profile.recentTitle} onChange={(event) => updateProfile('recentTitle', event.target.value)} className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"/></label>
            <label className="text-xs text-zinc-500">Years of experience<input type="number" min="0" max="80" value={profile.yearsExperience} onChange={(event) => updateProfile('yearsExperience', Number(event.target.value))} className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"/></label>
            {(['skills', 'education', 'inferredRoles'] as const).map((field) => <label key={field} className="text-xs capitalize text-zinc-500">{field === 'inferredRoles' ? 'Target roles' : field}<textarea rows={2} value={profile[field].join(', ')} onChange={(event) => updateProfile(field, event.target.value.split(',').map((value) => value.trim()).filter(Boolean))} className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100" placeholder="Separate entries with commas"/></label>)}
          </div>
          <button type="button" disabled={resumeBusy} onClick={() => void saveProfile()} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{profileReviewed ? 'Save profile changes' : 'Save and activate matching'}</button>
        </div>}
        {resumeError && <p role="alert" className="mt-3 text-sm text-amber-700 dark:text-amber-300">{resumeError}</p>}
      </div>

      <form onSubmit={(event) => { event.preventDefault(); void search(query, city, preciseLocation, radiusKm) }} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Job title, company, or skill" className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-800" />
          </label>
          <label className="sm:w-56"><span className="sr-only">City or region</span><input value={city} onChange={(event) => setCity(event.target.value)} placeholder="City or region" className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800" /></label>
          <button disabled={loading} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">{loading ? 'Searching…' : 'Search jobs'}</button>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <button type="button" aria-pressed={Boolean(preciseLocation)} onClick={() => preciseLocation ? (setPreciseLocation(null), void search(query, city)) : requestPreciseLocation()} className={`rounded-lg border px-3 py-2 text-xs font-medium ${preciseLocation ? 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-200' : 'border-zinc-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300'}`}>{preciseLocation ? 'Precise location on · Turn off' : 'Use my precise location'}</button>
          {preciseLocation && <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">Within <select value={radiusKm} onChange={(event) => { const radius = Number(event.target.value); setRadiusKm(radius); void search(query, city, preciseLocation, radius) }} className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"><option value={10}>10 km</option><option value={25}>25 km</option><option value={50}>50 km</option><option value={100}>100 km</option></select></label>}
          <p className="basis-full text-xs leading-5 text-zinc-500 dark:text-zinc-400">Precise location is optional. It is sent only with a job search to sort or filter nearby listings; it is not saved as location history. You can also search by city without granting location access.</p>
          {locationError && <p role="status" className="basis-full text-xs text-amber-700 dark:text-amber-300">{locationError}</p>}
        </div>
      </form>

      <p className="text-xs text-zinc-500 dark:text-zinc-400">Listings from {sources.length ? sources.join(', ') : 'connected job sources'}. Applications open on the source’s own site.</p>
      {preciseLocation && <p className="text-xs text-zinc-500 dark:text-zinc-400">Distance filtering applies to listings that include coordinates; remote jobs remain visible.</p>}
      {error && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">{error}</div>}
      {loading && jobs.length === 0 && <p className="py-10 text-center text-sm text-zinc-500">Loading job listings…</p>}
      {!loading && !error && jobs.length === 0 && <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">No listings match this search yet. Try a broader title or skill.</div>}
      <div className="grid gap-3 lg:grid-cols-2">
        {rankedJobs.map(({ job, match }) => (
          <article key={job.id} className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h2 className="font-semibold text-zinc-900 dark:text-zinc-100">{job.title}</h2><p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{job.company}</p></div>
              <div className="flex shrink-0 flex-col items-end gap-1"><span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{job.source}</span>{match.score !== undefined && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">{match.score}% match</span>}</div>
            </div>
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{job.location.remote ? 'Remote' : [job.location.city, job.location.country].filter(Boolean).join(', ') || 'Location not listed'}</p>
            {job.salaryRange && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{job.salaryRange.currency} {job.salaryRange.min?.toLocaleString() ?? '—'} – {job.salaryRange.max?.toLocaleString() ?? '—'}</p>}
            {match.skills.length > 0 && <div className="mt-3 rounded-lg bg-emerald-50/80 px-3 py-2 dark:bg-emerald-900/20"><p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">Why it matches</p><p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">Your profile includes {match.skills.slice(0, 5).join(', ')}{match.skills.length > 5 ? ` and ${match.skills.length - 5} more skills` : ''}.</p></div>}
            <div className="mt-3"><p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Role highlights</p><ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-5 text-zinc-600 dark:text-zinc-400">{summarizeDescription(job.description).map((bullet, index) => <li key={`${index}-${bullet}`}>{bullet}</li>)}</ul></div>
            <p className="mt-3 text-xs text-zinc-400">Posted {new Date(job.postedAt).toLocaleDateString()}</p>
            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => { event.preventDefault(); void openApplyLink(job.applyUrl) }} className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Apply on {job.company} ↗</a>
          </article>
        ))}
      </div>
    </section>
  )
}
