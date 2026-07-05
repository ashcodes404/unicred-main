// src/pages/landing/sections/Hero.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The very first thing a visitor sees: a big headline, supporting text,
// two call-to-action buttons, and an animated mock-dashboard graphic on
// the right (a fake, simplified preview of what the product looks like
// once logged in — built entirely from styled <div>s, not a real
// screenshot, so it always renders instantly with no image to load).
//
// ANIMATIONS USED HERE
// 1. Headline/subtext/buttons fade+slide up in a staggered sequence as
//    soon as the page loads (not scroll-triggered — this is above the
//    fold, so it should animate in immediately).
// 2. The mock-dashboard card gently floats up and down forever, using
//    Framer Motion's `animate` prop with a `repeat: Infinity` transition
//    — a classic "floating UI" effect used on a lot of SaaS landing pages.
// ─────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CalendarCheck2, TrendingUp } from 'lucide-react'
import { ROUTES } from '@/config/constants'

/**
 * fadeUpVariant — a reusable Framer Motion "variant" object.
 * A VARIANT is just a named set of animation states (here: `hidden` and
 * `visible`) that a <motion.*> element can switch between. Defining it
 * once and reusing it for every headline/subtext/button line below means
 * we don't repeat the same {opacity, y, transition} object four times.
 */
const fadeUpVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

/**
 * MockDashboardCard — the fake "product preview" graphic shown in the
 * hero. Purely decorative: real numbers/labels, but not connected to any
 * actual data — it exists to visually communicate "this is a dashboard
 * app" without needing a real screenshot.
 */
function MockDashboardCard() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-900/10 bg-white/95 shadow-[0_24px_64px_rgba(15,23,42,0.16)]">
      {/* Fake browser title bar — three coloured dots, like macOS window controls */}
      <div className="flex items-center gap-1.5 border-b border-slate-900/5 bg-slate-900/[0.03] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="flex-1 text-center text-[11px] text-slate-400">unicred.app/student</span>
      </div>

      <div className="flex flex-col gap-4 p-5">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">Dashboard</p>
            <p className="text-xs text-slate-400">Semester 5 · EE Batch 2022</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-400/20 text-xs font-bold text-indigo-600">
            RS
          </div>
        </div>

        {/* KPI row — three small stat tiles */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'CGPA', value: '8.4', color: 'text-indigo-600 bg-indigo-500/10 border-indigo-500/20' },
            { label: 'Attend', value: '87%', color: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20' },
            { label: 'Rank', value: '#12', color: 'text-sky-600 bg-sky-500/10 border-sky-500/20' },
          ].map((kpi) => (
            <div key={kpi.label} className={`rounded-lg border px-2 py-2 ${kpi.color}`}>
              <p className="font-display text-base font-extrabold">{kpi.value}</p>
              <p className="text-[9px] uppercase tracking-wide opacity-70">{kpi.label}</p>
            </div>
          ))}
        </div>

        {/* Fake bar chart — five bars of varying (hardcoded) heights */}
        <div>
          <p className="mb-1.5 text-[10px] uppercase tracking-wide text-slate-400">Subject Performance</p>
          <div className="flex h-11 items-end gap-1.5">
            {[88, 76, 91, 83, 70].map((height, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t ${i === 2 ? 'bg-indigo-500/70' : 'bg-indigo-500/25'}`}
                style={{ height: `${height * 0.46}px` }}
              />
            ))}
          </div>
        </div>

        {/* Fake "recent results" list */}
        <div className="overflow-hidden rounded-lg border border-slate-900/5 bg-slate-900/[0.02]">
          <div className="flex justify-between border-b border-slate-900/5 px-2.5 py-1.5">
            <span className="text-[9px] uppercase tracking-wide text-slate-400">Recent Results</span>
          </div>
          {[
            ['Data Structures', 88],
            ['Digital Circuits', 76],
          ].map(([name, mark]) => (
            <div key={name} className="flex items-center justify-between border-b border-slate-900/5 px-2.5 py-1.5 last:border-0">
              <span className="text-[10px] font-medium text-slate-700">{name}</span>
              <span className={`text-[10px] font-bold ${mark >= 85 ? 'text-emerald-500' : 'text-indigo-600'}`}>{mark}/100</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-20">
      {/* Faint background grid — purely decorative, aria-hidden so screen
          readers skip right over it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      {/* Soft indigo glow, top-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-32 h-[480px] w-[480px] rounded-full blur-[48px]"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 65%)' }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-16 md:grid-cols-2">
        {/* Left column — headline, subtext, CTAs */}
        <motion.div initial="hidden" animate="visible" transition={{ staggerChildren: 0.12 }}>
          <motion.span
            variants={fadeUpVariant}
            transition={{ duration: 0.5 }}
            className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600"
          >
            <CalendarCheck2 size={13} /> Built for modern schools
          </motion.span>

          <motion.h1
            variants={fadeUpVariant}
            transition={{ duration: 0.5 }}
            className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"
          >
            One platform for your{' '}
            <span className="bg-gradient-to-r from-indigo-500 to-sky-400 bg-clip-text text-transparent">
              entire school
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUpVariant}
            transition={{ duration: 0.5 }}
            className="mt-5 max-w-lg text-lg text-slate-500"
          >
            Results, attendance, timetables, and student achievements — all in one place,
            built for schools, faculty, and students alike.
          </motion.p>

          <motion.div variants={fadeUpVariant} transition={{ duration: 0.5 }} className="mt-8 flex flex-wrap gap-3">
            <Link
              to={ROUTES.REGISTER_SCHOOL}
              className="group inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(99,102,241,0.35)] transition-all hover:shadow-[0_10px_32px_rgba(99,102,241,0.5)] hover:-translate-y-0.5"
            >
              Register your school
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#guide"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-900/10 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <TrendingUp size={16} /> See how it works
            </a>
          </motion.div>
        </motion.div>

        {/* Right column — floating mock dashboard */}
        <div className="flex justify-center md:justify-end">
          <motion.div
            // A continuous, gentle up/down float. `repeat: Infinity` means
            // this loops forever; `repeatType: 'mirror'` plays the
            // animation forward then backward (instead of snapping back
            // to the start), which is what makes it feel like a smooth
            // float instead of a sawtooth jump.
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          >
            <MockDashboardCard />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Hero
