import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { JobListing } from './types.js'

const filename = resolve(process.env.JOB_DATABASE_PATH ?? 'data/jobs.sqlite')
mkdirSync(dirname(filename), { recursive: true })
const database = new Database(filename)
database.pragma('journal_mode = WAL')
database.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY, external_id TEXT NOT NULL, source TEXT NOT NULL,
    data TEXT NOT NULL, refreshed_at TEXT NOT NULL,
    UNIQUE(source, external_id)
  );
  CREATE INDEX IF NOT EXISTS jobs_refreshed_at ON jobs(refreshed_at);
`)

const upsert = database.prepare(`INSERT INTO jobs (id, external_id, source, data, refreshed_at)
  VALUES (@id, @externalId, @source, @data, @refreshedAt)
  ON CONFLICT(source, external_id) DO UPDATE SET id=excluded.id, data=excluded.data, refreshed_at=excluded.refreshed_at`)

export function upsertJobs(jobs: JobListing[]): void {
  const write = database.transaction((items: JobListing[]) => {
    for (const job of items) upsert.run({ id: job.id, externalId: job.externalId, source: job.source, data: JSON.stringify(job), refreshedAt: job.refreshedAt })
  })
  write(jobs)
}

export function getJobs(): JobListing[] {
  return (database.prepare('SELECT data FROM jobs').all() as { data: string }[]).map((row) => JSON.parse(row.data) as JobListing)
}

export function latestRefresh(): string | undefined {
  return (database.prepare('SELECT MAX(refreshed_at) AS value FROM jobs').get() as { value?: string } | undefined)?.value
}
