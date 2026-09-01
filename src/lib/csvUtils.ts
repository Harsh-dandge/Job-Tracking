import type { Application } from '../types'

export function exportApplicationsToCSV(applications: Application[]): void {
  // CSV headers
  const headers = [
    'Company',
    'Job Title',
    'Job ID',
    'Applied Date',
    'Email Used',
    'Resume Tag',
    'Referral',
    'Referrer Name',
    'Status',
    'Notes',
  ]

  // CSV rows
  const rows = applications.map((app) => [
    app.company,
    app.jobTitle,
    app.jobId || '',
    app.appliedDate,
    app.emailUsed,
    app.resumeTag,
    app.hasReferral ? 'Yes' : 'No',
    app.referrerName || '',
    app.status,
    app.notes || '',
  ])

  // Combine headers and rows
  const csvContent = [
    headers.map((h) => `"${h}"`).join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
    ),
  ].join('\n')

  // Create download link
  const element = document.createElement('a')
  element.setAttribute(
    'href',
    `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`,
  )
  element.setAttribute('download', `job-applications-${new Date().toISOString().split('T')[0]}.csv`)
  element.style.display = 'none'

  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

export async function importApplicationsFromCSV(
  file: File,
): Promise<Partial<Application>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const csv = event.target?.result as string
        const lines = csv.split('\n').filter((line) => line.trim())

        if (lines.length < 2) {
          reject(new Error('CSV file must contain headers and at least one data row'))
          return
        }

        // Parse headers
        const headers = parseCSVLine(lines[0])
        const headerMap: Record<string, number> = {}

        headers.forEach((header, idx) => {
          const normalized = header.toLowerCase().trim()
          headerMap[normalized] = idx
        })

        // Parse data rows
        const applications: Partial<Application>[] = []

        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i])
          if (values.length === 0) continue

          const app: Partial<Application> = {
            company: values[headerMap['company']] || '',
            jobTitle: values[headerMap['job title']] || '',
            jobId: values[headerMap['job id']] || undefined,
            appliedDate: values[headerMap['applied date']] || '',
            emailUsed: values[headerMap['email used']] || '',
            resumeTag: values[headerMap['resume tag']] || '',
            hasReferral:
              values[headerMap['referral']]?.toLowerCase() === 'yes' || false,
            referrerName: values[headerMap['referrer name']] || undefined,
            status: (values[headerMap['status']] || 'applied') as any,
            notes: values[headerMap['notes']] || undefined,
          }

          if (app.company && app.jobTitle && app.appliedDate && app.emailUsed && app.resumeTag) {
            applications.push(app)
          }
        }

        resolve(applications)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsText(file)
  })
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let insideQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      if (insideQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        insideQuotes = !insideQuotes
      }
    } else if (char === ',' && !insideQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }

  result.push(current.trim())
  return result
}
