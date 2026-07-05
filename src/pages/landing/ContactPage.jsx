// src/pages/landing/ContactPage.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The dedicated /contact page — a fuller version of the landing page's
// Contact section. Reuses the exact same ContactSection component (so
// the info cards themselves and their data never need to be written
// twice), and adds a page heading plus a map placeholder underneath.
//
// NO CONTACT FORM anywhere on this page — details only, as requested.
// ─────────────────────────────────────────────────────────────

import { MapPin } from 'lucide-react'
import { ContactSection } from './sections/ContactSection'
import { CONTACT_DETAILS } from '@/config/landingContent'

export default function ContactPage() {
  return (
    <div>
      <ContactSection />

      {/*
        Map placeholder. No real map/API key is wired up yet — rather
        than embedding a real map service (which would need an API key
        and a real address to point at), this shows a clearly-labelled
        placeholder block matching the same visual style as the guide
        screenshots elsewhere on the site. Swap this <div> for a real map
        embed (Google Maps, Mapbox, etc.) once a real address and API key
        are available.
      */}
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <div className="flex aspect-[16/6] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-indigo-300 bg-gradient-to-br from-indigo-50 to-sky-50 text-center">
          <MapPin aria-hidden="true" size={32} className="text-indigo-300" />
          <p className="text-sm font-semibold text-slate-600">Map placeholder</p>
          <p className="max-w-xs text-xs text-slate-400">{CONTACT_DETAILS.address}</p>
        </div>
      </div>
    </div>
  )
}
