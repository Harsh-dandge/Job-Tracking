import { Briefcase, LayoutDashboard, Plus, Rocket } from 'lucide-react'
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

  const activeApps = applications.filter(
    (app) => app.status === 'applied' || app.status === 'interview',
  ).length

  return (
    <aside className="sidebar-gradient flex w-[240px] shrink-0 flex-col border-r border-zinc-200">
      <div className="relative overflow-hidden border-b border-zinc-200 px-5 py-5">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-50/60 via-blue-50/40 to-transparent"
          aria-hidden
        />
        <div className="relative flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-500 shadow-sm">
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
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Main">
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
              style={{
                width: `${Math.min((activeApps / Math.max(applications.length, 1)) * 100, 100)}%`,
              }}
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
    </aside>
  )
}
