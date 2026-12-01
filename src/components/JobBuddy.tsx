import { ArrowRight, X } from 'lucide-react'
import { useState } from 'react'

export function JobBuddy({ onDiscover }: { onDiscover: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section aria-label="Scout job-search helper" role="dialog" className="w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-orange-100 bg-white p-4 shadow-xl shadow-orange-950/10 dark:border-zinc-700 dark:bg-zinc-900">
          <div className="flex items-start gap-3">
            <ScoutFace className="size-12 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Hi, I’m Scout!</h2>
                <button type="button" aria-label="Close Scout" onClick={() => setOpen(false)} className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <X size={15} />
                </button>
              </div>
              <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-300">Ready for a fresh lead? Search jobs by role or city, then save the ones you like.</p>
              <button type="button" onClick={() => { setOpen(false); onDiscover() }} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2 dark:focus:ring-offset-zinc-900">
                Explore jobs <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>
      )}
      <button type="button" aria-label="Open Scout, your job-search buddy" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="group inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white py-1.5 pr-3 pl-1.5 shadow-lg shadow-orange-950/10 transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-orange-400 dark:border-zinc-700 dark:bg-zinc-900">
        <ScoutFace className="size-10 transition-transform group-hover:rotate-[-6deg] motion-reduce:transform-none" />
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Scout</span>
      </button>
    </div>
  )
}

function ScoutFace({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 24C10 15 14 8 20 12L27 18M52 24C54 15 50 8 44 12L37 18" fill="#F6A65B" stroke="#C76B37" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16 31C16 21 23 17 32 17S48 21 48 31V40C48 50 41 56 32 56S16 50 16 40V31Z" fill="#F6A65B" stroke="#C76B37" strokeWidth="2.5" />
      <path d="M22 35C22 28 26 25 32 25S42 28 42 35V40C42 46 38 50 32 50S22 46 22 40V35Z" fill="#FFF4DF" />
      <path d="M26 34.5C26 32.8 27 31.8 28.5 31.8S31 32.8 31 34.5" stroke="#493A37" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M33 34.5C33 32.8 34 31.8 35.5 31.8S38 32.8 38 34.5" stroke="#493A37" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M30 39.5C30.8 38.5 33.2 38.5 34 39.5C33.7 41 32.9 41.8 32 41.8S30.3 41 30 39.5Z" fill="#C76B55" />
      <path d="M32 42V43.5M32 43.5C31.2 45 29.8 45 29 44.2M32 43.5C32.8 45 34.2 45 35 44.2" stroke="#493A37" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="24" cy="40" r="2" fill="#F2A09A" fillOpacity=".75" />
      <circle cx="40" cy="40" r="2" fill="#F2A09A" fillOpacity=".75" />
      <path d="M23 51C26 54 29 55 32 55S38 54 41 51L39 58H25L23 51Z" fill="#6A8FBA" />
      <path d="M32 54.5L34 57L32 60L30 57L32 54.5Z" fill="#F8D990" />
      <path d="M48 11L49 7M52 14L56 13M46 7L44 4" stroke="#F1BD5A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
