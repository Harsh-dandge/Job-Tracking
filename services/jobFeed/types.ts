export interface JobListing {
  id: string
  externalId: string
  source: string
  title: string
  company: string
  location: { city?: string; country?: string; lat?: number; lng?: number; remote: boolean }
  description: string
  applyUrl: string
  postedAt: string
  salaryRange?: { min?: number; max?: number; currency?: string }
  tags: string[]
  refreshedAt: string
}

export interface JobFeedAdapter {
  name: string
  fetch(query: { query: string; city?: string }): Promise<JobListing[]>
}

export interface ParsedResume {
  skills: string[]
  yearsExperience: number
  recentTitle: string
  education: string[]
  inferredRoles: string[]
}
