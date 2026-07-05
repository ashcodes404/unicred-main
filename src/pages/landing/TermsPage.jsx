// src/pages/landing/TermsPage.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The Terms & Conditions page. A readable, long-form legal-document
// layout: numbered sections with clear headings, and — on desktop only
// — a sticky table of contents down the left side that highlights
// whichever section is currently scrolled into view.
//
// All the actual legal TEXT lives in src/config/termsContent.js — this
// file only lays it out. See that file's own comment for how to edit
// the content (it's placeholder text, not real legal advice, until
// reviewed by a lawyer).
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { TERMS_SECTIONS, TERMS_LAST_UPDATED } from '@/config/termsContent'

/**
 * useActiveSection — watches every section heading on the page and
 * reports which one is CURRENTLY closest to the top of the viewport, so
 * the table of contents can highlight it.
 *
 * HOW THIS WORKS: IntersectionObserver is a built-in browser API that
 * tells us when a given element enters or leaves the viewport, without
 * us having to manually check scroll position on every scroll event
 * (which would run very often and hurt performance). We give it a list
 * of every section's DOM element; whenever one crosses into view, its
 * entry's `isIntersecting` becomes true and we record it as the active one.
 *
 * `rootMargin: '-20% 0px -70% 0px'` shrinks the "viewport" IntersectionObserver
 * watches down to a thin horizontal band near the top of the screen (20%
 * down from the top, ending 30% down from the top) — so a section is only
 * considered "active" once its heading has scrolled up near the top of
 * the screen, not merely anywhere on screen at all.
 */
function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the first entry currently intersecting (visible in our
        // shrunk-down "band") and mark it active. If several are
        // intersecting at once, this naturally prefers whichever comes
        // first in the entries list (roughly top-to-bottom order).
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActiveId(visible.target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' }
    )

    // Look up each section's heading element by id and start observing it.
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) // drop any id that didn't match an element (shouldn't happen, but safe)

    elements.forEach((el) => observer.observe(el))

    // Cleanup: stop observing when this component unmounts, or if
    // sectionIds ever changes — otherwise we'd leak observers.
    return () => observer.disconnect()
  }, [sectionIds])

  return activeId
}

export default function TermsPage() {
  const sectionIds = TERMS_SECTIONS.map((s) => s.id)
  const activeId = useActiveSection(sectionIds)

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <header className="mb-12">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-400">Last updated: {TERMS_LAST_UPDATED}</p>
      </header>

      <div className="grid grid-cols-1 gap-12 md:grid-cols-[220px_1fr]">
        {/* Table of contents — sticky on desktop (md and up), hidden on
            mobile (a long floating sidebar wouldn't fit well on a small
            screen, and mobile visitors can just scroll normally). */}
        <nav aria-label="Table of contents" className="hidden md:block">
          <div className="sticky top-28 flex flex-col gap-1 border-l border-slate-900/10 pl-4">
            {TERMS_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={[
                  'text-sm transition-colors',
                  activeId === section.id ? 'font-semibold text-indigo-600' : 'text-slate-500 hover:text-slate-900',
                ].join(' ')}
              >
                {section.title}
              </a>
            ))}
          </div>
        </nav>

        {/* Section content */}
        <div className="flex flex-col gap-12">
          {TERMS_SECTIONS.map((section) => (
            // scroll-mt-28 = Tailwind's scroll-margin-top. Without this,
            // clicking a TOC link would scroll the heading to be flush
            // against the very top of the viewport, hidden directly
            // behind the fixed navbar. This adds breathing room above the
            // heading equal to roughly the navbar's height.
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="font-display text-xl font-bold text-slate-900">{section.title}</h2>
              <div className="mt-3 flex flex-col gap-3">
                {section.body.map((paragraph, i) => (
                  <p key={i} className="leading-relaxed text-slate-600">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
