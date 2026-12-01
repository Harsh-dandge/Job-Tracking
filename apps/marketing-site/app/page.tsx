'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { PlatformDownload } from '@/components/PlatformDownload'
import { Reveal } from '@/components/Reveal'

function ProductMockup() {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div className="relative mx-auto w-full max-w-[530px]" animate={reduceMotion ? undefined : { y: [0, -5, 0] }} transition={reduceMotion ? undefined : { duration: 7, repeat: Infinity, ease: 'easeInOut' }}>
      <div className="absolute -inset-10 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#10131a] shadow-2xl shadow-black/60">
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-5 py-4"><span className="size-2 rounded-full bg-rose-400/80"/><span className="size-2 rounded-full bg-amber-300/80"/><span className="size-2 rounded-full bg-emerald-400/80"/><span className="ml-3 text-xs text-zinc-500">Job Tracker · Discover</span></div>
        <div className="grid grid-cols-[100px_1fr] sm:grid-cols-[130px_1fr]">
          <div className="space-y-4 border-r border-white/[0.07] p-4"><div className="flex items-center gap-2 text-xs font-semibold"><span className="grid size-6 place-items-center rounded-md bg-blue-500 text-[10px]">JT</span><span className="hidden sm:inline">Workspace</span></div><div className="space-y-2 pt-3 text-[10px] text-zinc-500"><p className="rounded-md bg-white/[0.06] px-2 py-2 text-zinc-200">◉ Discover jobs</p><p className="px-2 py-1">▤ Applications</p><p className="px-2 py-1">▥ Dashboard</p></div></div>
          <div className="min-w-0 p-4 sm:p-5"><div className="mb-3 flex items-end justify-between"><div><p className="text-[10px] text-zinc-500">Matched for your profile</p><h3 className="mt-1 text-sm font-semibold">Roles worth a closer look</h3></div><span className="rounded-md border border-white/10 px-2 py-1 text-[9px] text-zinc-400">Newest</span></div>
            <div className="rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-500/[0.09] to-white/[0.025] p-3 sm:p-4">
              <div className="flex items-start justify-between gap-2"><div><span className="text-[9px] font-medium text-zinc-500">STRIPE · REMOTE</span><h4 className="mt-1 text-sm font-semibold">Backend Engineer</h4><p className="mt-1 text-[10px] text-zinc-500">Platform · Full time</p></div><motion.span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold text-emerald-300" animate={reduceMotion ? undefined : { boxShadow: ['0 0 0 0 rgba(52,211,153,0)', '0 0 16px 1px rgba(52,211,153,.2)', '0 0 0 0 rgba(52,211,153,0)'] }} transition={reduceMotion ? undefined : { duration: 3, repeat: Infinity }}>92% match</motion.span></div>
              <div className="mt-3 rounded-lg bg-emerald-400/[0.07] p-2.5"><p className="text-[9px] font-semibold text-emerald-200">Why it matches</p><p className="mt-1 text-[9px] leading-4 text-emerald-100/70">Your profile includes TypeScript, Node.js, and PostgreSQL.</p></div>
              <div className="mt-3 flex items-center justify-between"><span className="text-[9px] text-zinc-500">Posted today · Stripe</span><span className="rounded-md bg-blue-500 px-2.5 py-1.5 text-[9px] font-semibold text-white">Apply on Stripe ↗</span></div>
            </div>
            <div className="mt-3 rounded-xl border border-white/[0.07] p-3"><div className="flex justify-between"><div><p className="text-[9px] text-zinc-500">LINEAR · NEW YORK, NY</p><p className="mt-1 text-xs font-medium">Product Engineer</p></div><span className="text-[10px] text-emerald-300">84% match</span></div></div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-5 hidden rounded-xl border border-white/10 bg-[#151922] px-4 py-3 shadow-xl sm:block"><p className="text-[10px] text-zinc-500">Your next role, narrowed down</p><div className="mt-2 flex gap-1"><i className="h-1.5 w-10 rounded-full bg-blue-500"/><i className="h-1.5 w-6 rounded-full bg-emerald-400"/><i className="h-1.5 w-4 rounded-full bg-white/10"/></div></div>
    </motion.div>
  )
}

const beats = [
  ['Too much noise', 'Most boards give every role equal weight.'],
  ['A clearer shortlist', 'Compare openings against skills you choose to share.'],
  ['Your process, in one place', 'Keep applications and follow-ups beside discovery.'],
]

const steps = [
  ['01', 'Add your resume', 'Review the skills and roles we extract before matching starts.'],
  ['02', 'See relevant listings', 'Browse current openings and the skills that overlap.'],
  ['03', 'Apply at the source', 'Open the employer or job board page directly.'],
  ['04', 'Search nearby, if you want', 'Enter a city, or opt in to a one-time precise location search.'],
]

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#090b10] text-zinc-100">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-blue-500 text-xs font-bold">JT</span><span className="text-sm font-semibold tracking-tight">Job Tracker</span></a>
        <nav className="flex items-center gap-5"><a href="#how" className="hidden text-xs text-zinc-400 hover:text-white sm:inline">How it works</a><a href="https://github.com/Harsh-dandge/Job-Tracking" className="hidden text-xs text-zinc-400 hover:text-white sm:inline">GitHub</a><PlatformDownload /></nav>
      </header>

      <section id="top" className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-12 sm:px-8 sm:pb-32 sm:pt-20 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[11px] text-zinc-300"><span className="size-1.5 rounded-full bg-blue-400"/>A focused job search workspace</p>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">Find work that fits <span className="text-blue-400">you.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-zinc-400 sm:text-lg">Browse current roles, see how your skills line up, and apply on the original posting. Keep your applications organized in the same place.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4"><PlatformDownload /><a href="#how" className="px-2 py-3 text-sm font-medium text-zinc-300 hover:text-white">See how it works <span aria-hidden="true">↓</span></a></div>
          <p className="mt-4 text-xs text-zinc-500">Available as a web app. Desktop and mobile builds appear when released.</p>
        </Reveal>
        <ProductMockup />
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl gap-7 px-5 py-12 sm:px-8 md:grid-cols-3 md:gap-10 md:py-14">
          {beats.map(([title, body], index) => <Reveal key={title} delay={index * 0.08}><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">0{index + 1}</p><h2 className="mt-3 text-lg font-semibold">{title}</h2><p className="mt-2 max-w-sm text-sm leading-6 text-zinc-400">{body}</p></Reveal>)}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">How it works</p><h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">A shorter path from search to application.</h2><p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base">Keep control at each step. Your profile is reviewed by you, location is optional, and applications stay on their original site.</p></Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([number, title, body], index) => <Reveal key={number} delay={index * 0.06}><article className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><span className="font-mono text-xs text-blue-300">{number}</span><h3 className="mt-8 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-400">{body}</p></article></Reveal>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-32">
        <Reveal className="grid items-center gap-10 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#141a25] via-[#10131a] to-[#0d1016] p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">A quick preview</p><h2 className="mt-4 text-3xl font-semibold tracking-tight">Know why a role made your list.</h2><p className="mt-4 text-sm leading-6 text-zinc-400">Each listing can show a match score, overlapping skills, role highlights, and a direct path to the source posting.</p><a href="/download" className="mt-6 inline-flex text-sm font-semibold text-blue-300 hover:text-blue-200">Get Job Tracker <span className="ml-2">↗</span></a></div>
          <div className="rounded-2xl border border-white/10 bg-[#0b0e14] p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] uppercase tracking-wider text-zinc-500">Example listing</p><h3 className="mt-2 text-lg font-semibold">Backend Engineer</h3><p className="mt-1 text-sm text-zinc-400">Stripe · Remote</p></div><div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-sm font-semibold text-emerald-300">92% match</div></div><div className="mt-5 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.045] p-4"><p className="text-xs font-semibold text-emerald-200">Why it matches</p><p className="mt-1.5 text-sm leading-6 text-zinc-300">Your profile includes TypeScript, Node.js, and PostgreSQL.</p></div><ul className="mt-4 space-y-2 text-sm text-zinc-400"><li>• Build reliable services for payments</li><li>• Work with a distributed engineering team</li><li>• Review the full role on the employer’s site</li></ul><a href="#download" className="mt-5 inline-flex rounded-lg bg-blue-500 px-4 py-2.5 text-xs font-semibold text-white">Apply on Stripe ↗</a><p className="mt-3 text-[10px] text-zinc-500">Illustrative preview</p></div>
        </Reveal>
      </section>

      <section id="download" className="border-y border-white/[0.07] bg-[#0d1016]">
        <Reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 sm:py-20 md:flex-row md:items-center">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Get started</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your next step starts here.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">Choose your device. The download page moves the best matching build to the top and includes a QR code for installing from another device.</p></div>
          <div className="flex shrink-0 flex-wrap items-center gap-3"><PlatformDownload /><a href="/download" className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-300 hover:bg-white/[0.05]">All platforms</a></div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <Reveal className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Plain-language data use</p><h2 className="mt-4 text-3xl font-semibold tracking-tight">Your data has a defined job.</h2><p className="mt-5 text-sm leading-7 text-zinc-400 sm:text-base">If you upload a resume, its text is sent to Anthropic to extract skills and experience. The app saves only the profile you review for job matching. Precise location is optional: when enabled, coordinates accompany that search to sort or filter nearby listings and are not kept as location history. City search works without location permission. Apply buttons open the original employer or job board page directly.</p></Reveal>
      </section>

      <footer className="border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 text-xs text-zinc-500 sm:px-8 md:flex-row md:items-center md:justify-between"><span>© {new Date().getFullYear()} Job Tracker</span><nav className="flex flex-wrap gap-5"><a className="hover:text-zinc-300" href="https://github.com/Harsh-dandge/Job-Tracking">GitHub repository</a><a className="hover:text-zinc-300" href="https://github.com/Harsh-dandge/Job-Tracking/releases">Changelog & releases</a><a className="hover:text-zinc-300" href="https://github.com/Harsh-dandge/Job-Tracking/issues">Contact / feedback</a></nav></div>
      </footer>
    </main>
  )
}
