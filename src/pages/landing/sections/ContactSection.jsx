// src/pages/landing/sections/ContactSection.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The "Contact Us" info cards — email, phone, address, and social links,
// each in its own small styled card. NO contact FORM anywhere (that was
// an explicit requirement) — this only ever displays details.
//
// This component is used in TWO places:
//   1. At the bottom of the landing page (a compact version).
//   2. On the dedicated /contact page (ContactPage.jsx), which renders
//      this same component plus a bigger heading and a map placeholder
//      around it.
// Building it once as its own component (instead of copy-pasting the
// cards into both pages) means editing a card's style only ever needs to
// happen in one place.
//
// All the actual contact VALUES (email, phone, etc.) come from
// src/config/landingContent.js's CONTACT_DETAILS object — see that file
// for the current placeholder values and their TODOs.
// ─────────────────────────────────────────────────────────────

import { Mail, Phone, MapPin, Share2 } from 'lucide-react'
import { SectionReveal } from './SectionReveal'
import { CONTACT_DETAILS } from '@/config/landingContent'

/**
 * ContactCard — one small card: an icon, a label, and a value. `href`,
 * if given, makes the value a clickable link (e.g. "mailto:" for email,
 * "tel:" for phone) instead of plain unclickable text.
 */
function ContactCard({ icon: Icon, label, value, href, delay }) {
  return (
    <SectionReveal delay={delay}>
      <div className="flex h-full flex-col items-center gap-3 rounded-2xl border border-slate-900/10 bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
          <Icon size={20} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        {href ? (
          <a href={href} className="break-all text-sm font-semibold text-slate-900 hover:text-indigo-600">
            {value}
          </a>
        ) : (
          <p className="text-sm font-semibold text-slate-900">{value}</p>
        )}
      </div>
    </SectionReveal>
  )
}

export function ContactSection() {
  // Build one comma-separated string of social platform names (e.g.
  // "LinkedIn, Twitter, Instagram") to show as the 4th card's value —
  // .map() pulls out just the `label` from each social object, then
  // .join(', ') glues them into one readable string.
  const socialsSummary = CONTACT_DETAILS.socials.map((s) => s.label).join(', ')

  return (
    <section id="contact" className="py-24">
      <div className="mx-auto max-w-5xl px-6">
        <SectionReveal className="mb-12 text-center">
          <span className="mb-3 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Contact
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Get in touch
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-500">
            Have a question about Unicred for your school? Reach us any of these ways.
          </p>
        </SectionReveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <ContactCard icon={Mail} label="Email" value={CONTACT_DETAILS.email} href={`mailto:${CONTACT_DETAILS.email}`} delay={0} />
          <ContactCard icon={Phone} label="Phone" value={CONTACT_DETAILS.phone} href={`tel:${CONTACT_DETAILS.phone}`} delay={0.06} />
          <ContactCard icon={MapPin} label="Address" value={CONTACT_DETAILS.address} delay={0.12} />
          <ContactCard icon={Share2} label="Follow us" value={socialsSummary} delay={0.18} />
        </div>
      </div>
    </section>
  )
}

export default ContactSection
