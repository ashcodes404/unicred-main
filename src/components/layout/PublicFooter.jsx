// src/components/layout/PublicFooter.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The footer shown at the bottom of every PUBLIC page (Landing, Terms &
// Conditions, Contact Us, 404). Like PublicNavbar, it's rendered once by
// PublicLayout.jsx so every public page automatically gets the same one.
//
// It shows:
//   - The brand logo + a one-line description
//   - Quick links (same anchors as the navbar)
//   - A link to the Terms & Conditions page
//   - Social links (from the shared contact data file)
//   - A copyright line with the CURRENT year, computed automatically so
//     nobody has to remember to update it every January.
// ─────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom'
import { BRAND_NAME, NAV_LINKS, CONTACT_DETAILS } from '@/config/landingContent'
import { ROUTES } from '@/config/constants'

export function PublicFooter() {
  // `new Date().getFullYear()` = built-in JS: creates a Date object for
  // "right now" and reads its 4-digit year (e.g. 2026). Computed at
  // render time, so the copyright year is always correct without any
  // manual updates.
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-slate-900/10 bg-white/60">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Brand column */}
          <div>
            <div className="flex items-center gap-2">
              <img src="/unicred-logo.png" alt={BRAND_NAME} className="h-7 w-7" />
              <span className="font-display text-base font-bold text-slate-900">{BRAND_NAME}</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              The all-in-one school management platform for results, attendance, timetables, and more.
            </p>
          </div>

          {/* Quick links column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Quick links</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-slate-600 hover:text-slate-900">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={ROUTES.TERMS} className="text-sm text-slate-600 hover:text-slate-900">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Socials column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Follow us</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {CONTACT_DETAILS.socials.map((social) => (
                <li key={social.label}>
                  {/* target="_blank" opens the link in a new tab.
                      rel="noopener noreferrer" is a required security
                      pairing with target="_blank": "noopener" stops the
                      new tab from getting a JS reference back to this
                      page (which a malicious site could otherwise use to
                      redirect us), and "noreferrer" stops our page URL
                      from being sent to the linked site. */}
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-slate-600 hover:text-slate-900"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-900/10 pt-6 text-center text-sm text-slate-400">
          © {year} {BRAND_NAME}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default PublicFooter
