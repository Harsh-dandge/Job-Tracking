import { Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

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

export function JobDiscovery({ userId }: { userId: string }) {
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState<JobListing[]>([])
  const [sources, setSources] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const search = useCallback(async (term: string) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (term.trim()) params.set('query', term.trim())
      const response = await fetch(`/api/jobs?${params}`)
      const data = await response.json() as FeedResponse | { error?: string }
      if (!response.ok) throw new Error('error' in data ? data.error : 'Could not load jobs.')
      setJobs((data as FeedResponse).jobs)
      setSources((data as FeedResponse).meta.sources)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load jobs. Start the discovery API and try again.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void search('') }, [search])
  void userId

  return (
    <section className="space-y-4">
      <form onSubmit={(event) => { event.preventDefault(); void search(query) }} className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Job title, company, or skill" className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-800" />
        </label>
        <button disabled={loading} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">{loading ? 'Searching…' : 'Search jobs'}</button>
      </form>

      <p className="text-xs text-zinc-500 dark:text-zinc-400">Listings from {sources.length ? sources.join(', ') : 'connected job sources'}. Applications open on the source’s own site.</p>
      {error && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">{error}</div>}
      {loading && jobs.length === 0 && <p className="py-10 text-center text-sm text-zinc-500">Loading job listings…</p>}
      {!loading && !error && jobs.length === 0 && <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">No listings match this search yet. Try a broader title or skill.</div>}
      <div className="grid gap-3 lg:grid-cols-2">
        {jobs.map((job) => (
          <article key={job.id} className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h2 className="font-semibold text-zinc-900 dark:text-zinc-100">{job.title}</h2><p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{job.company}</p></div>
              <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{job.source}</span>
            </div>
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{job.location.remote ? 'Remote' : [job.location.city, job.location.country].filter(Boolean).join(', ') || 'Location not listed'}</p>
            {job.salaryRange && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{job.salaryRange.currency} {job.salaryRange.min?.toLocaleString() ?? '—'} – {job.salaryRange.max?.toLocaleString() ?? '—'}</p>}
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{job.description}</p>
            <p className="mt-3 text-xs text-zinc-400">Posted {new Date(job.postedAt).toLocaleDateString()}</p>
            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">View original listing ↗</a>
          </article>
        ))}
      </div>
    </section>
  )
}
