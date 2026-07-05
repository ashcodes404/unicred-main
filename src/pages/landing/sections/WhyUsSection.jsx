// src/pages/landing/sections/WhyUsSection.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The "Why Us" section — a grid of core feature highlights, each with an
// icon, a title, and a short description. Every card fades/slides into
// view as it scrolls in (via SectionReveal), and lifts slightly on hover.
//
// The actual feature list (icon name, title, description) lives in
// src/config/landingContent.js's WHY_US_FEATURES array — this file only
// decides how to lay it out and animate it.
//
// HOW ICONS ARE LOOKED UP BY NAME
// landingContent.js stores each feature's icon as a STRING (e.g.
// "ShieldCheck"), not as an imported component — that file is meant to
// stay plain data with no JSX/React imports in it. Here, we import ONLY
// the specific icons WHY_US_FEATURES actually uses (named imports), and
// put them in a small lookup object keyed by the same string names. This
// is deliberately NOT `import * as LucideIcons from 'lucide-react'` —
// that form pulls the ENTIRE icon library (hundreds of icons) into the
// page's bundle, since a bundler can't tell which ones you'll actually
// use through a dynamic `LucideIcons[name]` lookup. Named imports let
// Vite "tree-shake" (strip out) every icon we don't import, keeping the
// page's downloaded JS much smaller.
//
// If you add a new feature to WHY_US_FEATURES with a new icon name, add
// a matching import + map entry here too.
// ─────────────────────────────────────────────────────────────

import { CalendarRange, BarChart3, CalendarClock, ShieldCheck, TrendingUp, Building2, Circle } from 'lucide-react'
import { SectionReveal } from './SectionReveal'
import { WHY_US_FEATURES } from '@/config/landingContent'

// String name -> icon component. Keys must match the `icon` string used
// in each WHY_US_FEATURES entry exactly.
const ICONS = { CalendarRange, BarChart3, CalendarClock, ShieldCheck, TrendingUp, Building2 }

function FeatureCard({ feature, delay }) {
  // Look up the icon component by name. Falls back to a generic circle
  // icon if a typo ever sneaks into landingContent.js and the named icon
  // isn't in the ICONS map above — better to show SOME icon than to
  // crash the whole page over a missing one.
  const Icon = ICONS[feature.icon] ?? Circle

  return (
    <SectionReveal delay={delay} className="group h-full">
      <div className="flex h-full flex-col gap-4 rounded-2xl border border-slate-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-400/40 hover:shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 transition-colors group-hover:bg-indigo-500 group-hover:text-white">
          <Icon size={22} />
        </div>
        <h3 className="font-display text-base font-bold text-slate-900">{feature.title}</h3>
        <p className="text-sm leading-relaxed text-slate-500">{feature.desc}</p>
      </div>
    </SectionReveal>
  )
}

export function WhyUsSection() {
  return (
    <section id="why-us" className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal className="mb-14 text-center">
          <span className="mb-3 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Why us
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything a school needs, built in
          </h2>
        </SectionReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_US_FEATURES.map((feature, i) => (
            // Small staggered delay per card (capped at ~0.4s so a long
            // list doesn't take forever to finish revealing) — gives the
            // grid a wave-like appearance instead of every card popping
            // in at once.
            <FeatureCard key={feature.title} feature={feature} delay={Math.min(i * 0.08, 0.4)} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyUsSection
