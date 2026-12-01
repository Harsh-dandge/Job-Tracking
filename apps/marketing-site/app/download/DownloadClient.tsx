'use client'

import QRCode from 'qrcode'
import { useEffect, useState, useSyncExternalStore } from 'react'

type Platform = 'android' | 'ios' | 'windows' | 'mac' | 'linux' | 'other'
interface DownloadAsset { name: string; url: string }
interface ReleaseData { assets: DownloadAsset[]; releasesUrl: string }

function detectPlatform(userAgent: string): Platform {
  if (/android/i.test(userAgent)) return 'android'
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'ios'
  if (/Windows/i.test(userAgent)) return 'windows'
  if (/Macintosh|Mac OS X/i.test(userAgent)) return 'mac'
  if (/Linux/i.test(userAgent)) return 'linux'
  return 'other'
}

const supported: Platform[] = ['windows', 'mac', 'linux', 'android', 'ios']
const noSubscribe = () => () => undefined
const getClientPlatform = () => detectPlatform(navigator.userAgent)
const getServerPlatform = (): Platform => 'other'

const labels: Record<Platform, string> = {
  android: 'Get it on Android', ios: 'Download on iOS', windows: 'Download for Windows',
  mac: 'Download for macOS', linux: 'Download for Linux', other: 'Browse all downloads',
}

function matchAsset(platform: Platform, assets: DownloadAsset[]) {
  const matchers: Record<Platform, RegExp> = {
    android: /\.apk$/i, ios: /\.ipa$/i,
    windows: /\.(exe|msi)$/i, mac: /\.dmg$/i, linux: /\.(appimage|deb)$/i, other: /\.(exe|msi|dmg|appimage|deb|apk)$/i,
  }
  return assets.find((asset) => matchers[platform].test(asset.name))
}

export function DownloadClient() {
  const platform = useSyncExternalStore(noSubscribe, getClientPlatform, getServerPlatform)
  const [release, setRelease] = useState<ReleaseData>({ assets: [], releasesUrl: 'https://github.com/Harsh-dandge/Job-Tracking/releases' })
  const [qr, setQr] = useState('')

  useEffect(() => {
    void fetch('/api/releases').then((response) => response.json()).then((data: ReleaseData) => setRelease(data)).catch(() => undefined)
    void QRCode.toDataURL(`${window.location.origin}/download`, { width: 220, margin: 1, color: { dark: '#111827', light: '#ffffff' } }).then(setQr)
  }, [])

  const testFlight = process.env.NEXT_PUBLIC_IOS_TESTFLIGHT_URL
  const platformOrder = [platform, ...supported.filter((item) => item !== platform)]

  function hrefFor(target: Platform) {
    if (target === 'ios') return testFlight || release.releasesUrl
    return matchAsset(target, release.assets)?.url ?? release.releasesUrl
  }

  const primary = platformOrder[0]
  const primaryAsset = matchAsset(primary, release.assets)
  const iosReady = Boolean(testFlight)

  return (
    <main className="min-h-screen bg-[#090b10] px-5 py-8 text-zinc-100 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <a href="/" className="text-sm font-semibold tracking-wide text-zinc-300 hover:text-white">← Job Tracker</a>
        <div className="grid items-center gap-10 py-16 md:grid-cols-[1fr_auto] md:py-24">
          <section>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">One download page · every device</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-6xl">Get Job Tracker on your device.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400">We detected <span className="font-medium text-zinc-200">{platform === 'mac' ? 'macOS' : platform}</span> and moved its download to the top.</p>
            <a href={hrefFor(primary)} className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-400" target={primaryAsset || primary === 'ios' && iosReady ? undefined : '_blank'} rel="noreferrer">
              {primary === 'ios' && !iosReady ? 'iOS beta link coming soon' : primaryAsset ? labels[primary] : `View ${primary === 'other' ? 'all' : primary} release options`}
            </a>
            {!primaryAsset && primary !== 'ios' && <p className="mt-3 text-xs text-zinc-500">Installers will appear here when a release is published.</p>}
            {primary === 'ios' && !iosReady && <p className="mt-3 text-xs text-zinc-500">iOS distribution requires an Apple-signed TestFlight build.</p>}
          </section>
          <aside className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center">
            <p className="text-sm font-medium">Install from another device</p>
            <div className="mx-auto mt-4 grid size-56 place-items-center rounded-xl bg-white p-3">
              {qr ? <img src={qr} alt="QR code linking to the device-aware download page" width="220" height="220" /> : <span className="text-xs text-zinc-500">Preparing QR code…</span>}
            </div>
            <p className="mt-3 text-xs text-zinc-500">Scan to open this page on your phone.</p>
          </aside>
        </div>
        <section className="border-t border-white/10 py-10">
          <h2 className="text-lg font-semibold">Other platforms</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {supported.map((target) => {
              const asset = matchAsset(target, release.assets)
              const isAvailable = target === 'ios' ? iosReady : Boolean(asset)
              return <a key={target} href={hrefFor(target)} target={isAvailable ? undefined : '_blank'} rel="noreferrer" className="rounded-xl border border-white/10 bg-white/[0.035] p-4 transition-colors hover:border-white/25 hover:bg-white/[0.07]">
                <span className="block text-sm font-medium">{labels[target]}</span>
                <span className="mt-1 block text-xs text-zinc-500">{target === 'ios' && !iosReady ? 'TestFlight not configured' : asset?.name ?? 'Check releases'}</span>
              </a>
            })}
          </div>
        </section>
        <footer className="border-t border-white/10 py-6 text-xs text-zinc-500">Builds are distributed through GitHub Releases and Apple TestFlight. <a href="https://github.com/Harsh-dandge/Job-Tracking/releases" className="underline underline-offset-4 hover:text-zinc-300">Release notes and files</a></footer>
      </div>
    </main>
  )
}
