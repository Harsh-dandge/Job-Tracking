import {
  Briefcase,
  LayoutDashboard,
  Menu,
  Plus,
  Rocket,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { View } from '../types'
import { useApplications } from '../lib/useApplications'

interface SidebarProps {
  currentView: View
  onNavigate: (view: View) => void
}

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'applications', label: 'Applications', icon: Briefcase },
  { id: 'add', label: 'Add application', icon: Plus },
]

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { demoCount, clearDemoData, applications } = useApplications()
  const [open, setOpen] = useState(false)

  const activeApps = applications.filter(
    (app) => app.status === 'applied' || app.status === 'interview',
  ).length

  useEffect(() => {
    if (!open) return
    const handle = window.setTimeout(() => setOpen(false), 0)
    return () => window.clearTimeout(handle)
  }, [currentView, open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const ratio =
    applications.length === 0
      ? 0
      : Math.min((activeApps / applications.length) * 100, 100)

  const NavContent = (
    <>
      <div className="relative overflow-hidden border-b border-zinc-200 px-5 py-5">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-50/60 via-blue-50/40 to-transparent"
          aria-hidden
        />
        <div className="relative flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-500 shadow-sm">
              <Rocket size={16} className="text-white" strokeWidth={2.25} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-900">
                Job Tracker <span className="brand-gradient">Pro</span>
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Career pipeline dashboard
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 md:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3" aria-label="Main">
        <p className="px-3 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Workspace
        </p>
        {NAV.map((item) => {
          const Icon = item.icon
          const active = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-all ${
                active
                  ? 'nav-active'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
              }`}
            >
              <Icon size={16} strokeWidth={1.75} />
              {item.label}
              {active && (
                <span className="ml-auto size-1.5 rounded-full bg-blue-500 animate-pulse-soft" />
              )}
            </button>
          )
        })}

        <div className="mt-5 rounded-xl border border-zinc-200/80 bg-gradient-to-br from-blue-50/60 via-white to-indigo-50/40 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            In motion
          </p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900">
            {activeApps}
          </p>
          <p className="text-[11px] text-zinc-500">
            Active applications to follow up on
          </p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>
      </nav>

      {demoCount > 0 && (
        <div className="border-t border-zinc-200 p-4">
          <button
            type="button"
            onClick={clearDemoData}
            className="text-xs text-zinc-400 underline-offset-2 hover:text-zinc-600 hover:underline"
          >
            Clear demo data
          </button>
        </div>
      )}
    </>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed top-3 left-3 z-40 inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white/90 p-2 text-zinc-700 shadow-sm backdrop-blur transition-colors hover:bg-white md:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      <aside className="sidebar-gradient hidden w-[240px] shrink-0 flex-col border-r border-zinc-200 md:flex">
        {NavContent}
      </aside>

      <div
        className={`fixed inset-0 z-50 md:hidden ${
          open ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-zinc-900/40 backdrop-blur-sm transition-opacity duration-200 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          className={`sidebar-gradient absolute top-0 left-0 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-zinc-200 shadow-xl transition-transform duration-300 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Main menu"
        >
          {NavContent}
        </aside>
      </div>
    </>
  )
}
