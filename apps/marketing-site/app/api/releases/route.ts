import { NextResponse } from 'next/server'

const repository = 'Harsh-dandge/Job-Tracking'

export async function GET() {
  try {
    const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Job-Tracker-Download-Page' },
      next: { revalidate: 300 },
    })
    if (!response.ok) return NextResponse.json({ assets: [], releasesUrl: `https://github.com/${repository}/releases` })
    const release = await response.json() as { html_url?: string; assets?: { name: string; browser_download_url: string }[] }
    return NextResponse.json({
      assets: (release.assets ?? []).map(({ name, browser_download_url }) => ({ name, url: browser_download_url })),
      releasesUrl: release.html_url ?? `https://github.com/${repository}/releases`,
    })
  } catch {
    return NextResponse.json({ assets: [], releasesUrl: `https://github.com/${repository}/releases` })
  }
}
