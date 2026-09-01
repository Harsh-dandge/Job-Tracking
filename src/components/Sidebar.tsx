import { Briefcase, LayoutDashboard, Plus } from 'lucide-react'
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
  const { demoCount, clearDemoData } = useApplications()

  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 px-5 py-5">
        <p className="text-sm font-medium text-zinc-900">Job Tracker Pro</p>
        <p className="mt-0.5 text-xs text-zinc-500">Career pipeline dashboard</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Main">
        {NAV.map((item) => {
          const Icon = item.icon
          const active = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                active
                  ? 'bg-blue-50 font-medium text-blue-700'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
              }`}
            >
              <Icon size={16} strokeWidth={1.75} />
              {item.label}
            </button>
          )
        })}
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
