import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Job Tracker — Find work that fits',
  description: 'Search current job listings, review skill matches, and apply on the original employer or job board site.',
  openGraph: {
    title: 'Job Tracker — Find work that fits',
    description: 'A clearer way to find, match, and track your next role.',
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = { themeColor: '#090b10', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>
}
