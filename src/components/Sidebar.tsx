import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Rocket,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { View } from '../types'
import { useApplications } from '../lib/useFirebaseApplications'
import { useTheme } from '../lib/ThemeContext'

interface SidebarProps {
  currentView: View
  onNavigate: (view: View) => void
}

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'applications', label: 'Applications', icon: Briefcase },
  { id: 'discover', label: 'Discover jobs', icon: Search },
  { id: 'add', label: 'Add application', icon: Plus },
]

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { applications, user, logout } = useApplications()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)

  const activeApps = applications.filter(
    (app) => app.status === 'applied' || app.status === 'interview',
  ).length

  // Close drawer on Escape
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const ratio =
    applications.length === 0
      ? 0
      : Math.min((activeApps / applications.length) * 100, 100)

  const handleNav = (next: View) => {
    onNavigate(next)
    setOpen(false)
  }

  const handleLogout = async () => {
    await logout()
    setOpen(false)
  }

  // Reusable sidebar content
  const renderSidebarContent = (onClose?: () => void) => (
    <>
      {/* Brand header */}
      <div className="relative border-b border-zinc-200 dark:border-zinc-800 px-5 py-5">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-50/60 via-blue-50/40 to-transparent dark:from-indigo-900/20 dark:via-blue-900/10"
          aria-hidden
        />
        <div className="relative flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-500 shadow-sm">
            <Rocket size={16} className="text-white" strokeWidth={2.25} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Job Tracker <span className="brand-gradient">Pro</span>
            </p>
            <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {user?.email ?? 'Career pipeline dashboard'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggle}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 select-none" aria-label="Main">
        <p className="px-3 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Workspace
        </p>
        {NAV.map((item) => {
          const Icon = item.icon
          const active = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-all ${
                active
                  ? 'nav-active'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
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

        {/* Stats */}
        <div className="mt-5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-gradient-to-br from-blue-50/60 via-white to-indigo-50/40 dark:from-blue-900/20 dark:via-zinc-900 dark:to-indigo-900/20 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            In motion
          </p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {activeApps}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Active applications to follow up on
          </p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>
      </nav>

      {/* Logout footer */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-600 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:text-zinc-400 dark:hover:bg-rose-900/20 dark:hover:text-rose-400"
          aria-label="Sign out"
        >
          <LogOut size={16} strokeWidth={1.75} />
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Hamburger - mobile only, ALWAYS clickable with high z-index and safe-area positioning */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] left-[calc(0.75rem+env(safe-area-inset-left,0px))] z-[60] flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200/80 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 shadow-md backdrop-blur transition-colors hover:bg-zinc-50 active:bg-zinc-100 dark:hover:bg-zinc-800 dark:active:bg-zinc-700"
        aria-label="Open menu"
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        <Menu size={20} className="text-zinc-700 dark:text-zinc-300" />
      </button>

      {/* Mobile overlay (z-50) */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-50"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm" />
        </div>
      )}

      {/* Mobile drawer (z-55, above overlay, with safe areas) */}
      {open && (
        <aside
          className="md:hidden fixed inset-y-0 left-0 z-[55] flex w-[280px] max-w-[85vw] flex-col bg-white dark:bg-zinc-900 shadow-2xl pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)]"
          role="dialog"
          aria-modal="true"
          aria-label="Main menu"
        >
          {renderSidebarContent(() => setOpen(false))}
        </aside>
      )}

      {/* Desktop sidebar (always visible on md+) */}
      <aside
        className="sidebar-gradient hidden w-[240px] shrink-0 flex-col border-r border-zinc-200 md:flex"
        role="complementary"
      >
        {renderSidebarContent()}
      </aside>
    </>
  )
}
