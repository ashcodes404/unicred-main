// src/pages/landing/sections/FounderNote.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// A short, personal, signed message from the founder — this is meant to
// make the product feel like it was built by real people who understand
// the problem, not just a faceless company. Quote-styling + a subtle
// entrance animation (via SectionReveal) keep it feeling authentic
// rather than like another marketing block.
//
// All the actual TEXT (name, role, note, photo) lives in
// src/config/landingContent.js's FOUNDER_NOTE object — this file only
// decides how to LAY IT OUT. See that file for the placeholder values
// and their TODOs.
// ─────────────────────────────────────────────────────────────

import { Quote } from 'lucide-react'
import { SectionReveal } from './SectionReveal'
import { FOUNDER_NOTE } from '@/config/landingContent'

/**
 * FounderAvatar — shows the founder's real photo if one is set in
 * landingContent.js, otherwise falls back to a placeholder: a circle with
 * the founder's initials on a gradient background. This means the layout
 * never shows a broken-image icon, even before a real photo is added.
 */
function FounderAvatar() {
  if (FOUNDER_NOTE.photoUrl) {
    return (
      <img
        src={FOUNDER_NOTE.photoUrl}
        alt={FOUNDER_NOTE.name}
        className="h-20 w-20 rounded-full object-cover shadow-lg"
      />
    )
  }

  // Build initials from the name, e.g. "TODO_FOUNDER_NAME" -> "TF".
  // .split(' ') breaks the name into words on each space, .map takes the
  // first letter of each word, .join('') glues them back into one string,
  // .slice(0, 2) keeps only the first two letters (in case of a long name).
  const initials = FOUNDER_NOTE.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-sky-400 font-display text-2xl font-bold text-white shadow-lg">
      {initials}
    </div>
  )
}

export function FounderNote() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-3xl px-6">
        <SectionReveal>
          <div className="relative rounded-2xl border border-slate-900/10 bg-white/70 p-8 shadow-sm sm:p-10">
            {/* Large decorative quote icon in the top-left corner */}
            <Quote
              aria-hidden="true"
              size={40}
              className="absolute -top-5 left-8 rounded-full bg-indigo-500 p-2 text-white shadow-lg"
            />

            <p className="mt-4 text-lg italic leading-relaxed text-slate-700">
              "{FOUNDER_NOTE.note}"
            </p>

            <div className="mt-6 flex items-center gap-4">
              <FounderAvatar />
              <div>
                <p className="font-display text-base font-bold text-slate-900">{FOUNDER_NOTE.name}</p>
                <p className="text-sm text-slate-500">{FOUNDER_NOTE.role}</p>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

export default FounderNote
