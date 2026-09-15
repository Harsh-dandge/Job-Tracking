import { Download, Upload, AlertCircle } from 'lucide-react'
import { useRef, useState } from 'react'
import { exportApplicationsToCSV, importApplicationsFromCSV } from '../lib/csvUtils'
import type { Application } from '../types'

interface CSVTransferProps {
  applications: Application[]
  onImport: (applications: Partial<Application>[]) => Promise<void>
  isLoading?: boolean
}

export function CSVTransfer({
  applications,
  onImport,
  isLoading = false,
}: CSVTransferProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error'
    message?: string
    count?: number
  }>({ status: 'idle' })

  const handleExport = () => {
    exportApplicationsToCSV(applications)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImportResult({ status: 'loading' })
    setIsImporting(true)

    try {
      const imported = await importApplicationsFromCSV(file)
      await onImport(imported)
      setImportResult({
        status: 'success',
        message: `Successfully imported ${imported.length} application(s)`,
        count: imported.length,
      })
      // Reset after 3 seconds
      setTimeout(() => setImportResult({ status: 'idle' }), 3000)
    } catch (error) {
      setImportResult({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to import CSV file',
      })
    } finally {
      setIsImporting(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={handleExport}
          disabled={applications.length === 0 || isLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Download size={16} />
          Export to CSV
        </button>

        <button
          type="button"
          onClick={handleImportClick}
          disabled={isImporting || isLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Upload size={16} />
          {isImporting ? 'Importing...' : 'Import from CSV'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Import CSV file"
        />
      </div>

      {importResult.status !== 'idle' && (
        <div
          className={`flex items-start gap-3 rounded-lg p-3 text-sm ${
            importResult.status === 'success'
              ? 'border border-green-200 bg-green-50 text-green-900 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-200'
              : importResult.status === 'error'
                ? 'border border-red-200 bg-red-50 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200'
                : 'border border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200'
          }`}
        >
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">
              {importResult.status === 'success'
                ? 'Import successful'
                : importResult.status === 'error'
                  ? 'Import failed'
                  : 'Importing...'}
            </p>
            {importResult.message && (
              <p className="mt-1 text-xs opacity-80">{importResult.message}</p>
            )}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-300">
        <p className="font-medium">CSV Format</p>
        <p className="mt-1">
          Export creates a backup of your applications. Import requires columns:
          Company, Job Title, Applied Date, Email Used, Resume Tag
        </p>
      </div>
    </div>
  )
}
