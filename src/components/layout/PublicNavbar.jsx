// src/components/layout/PublicNavbar.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The navigation bar shown at the top of every PUBLIC page (Landing,
// Terms & Conditions, Contact Us, 404). It is rendered ONCE by
// PublicLayout.jsx and stays on screen while the page content underneath
// it changes — that's what makes it "shared".
//
// STYLING NOTE FOR THIS FILE
// This file (and every other file under src/pages/landing and this
// shared public layout) uses TAILWIND CSS utility classes (className="...").
// This is different from the rest of the app (dashboards, forms, etc.),
// which styles everything with inline style={{}} objects. Both approaches
// exist in this project on purpose — Tailwind for the public marketing
// pages, inline styles for the logged-in app — so don't be confused if
// you open a dashboard page and see a different style.
//
// KEY FEATURES OF THIS NAVBAR
// 1. Glassmorphism: a semi-transparent, blurred background so page
//    content is still faintly visible through it (the frosted-glass look).
// 2. Sticky: `position: fixed` in Tailwind's `fixed` class keeps it
//    pinned to the top of the viewport even while the page scrolls.
// 3. Shrinks after scrolling: we track the page's scroll position with a
//    React `useState` + `useEffect`, and once the user has scrolled down
//    a little, we swap in a shorter, more opaque version of the bar.
// 4. Mobile menu: below a certain screen width, the nav links collapse
//    behind a hamburger button. Tapping it slides a full menu in from the
//    side, animated with Framer Motion.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
// AnimatePresence = a Framer Motion component that lets an element play
// an EXIT animation before React removes it from the DOM. Normally, when
// you stop rendering a component, React deletes it instantly — there's
// no time for a "slide back out" animation to play. AnimatePresence
// delays the actual removal until the exit animation you define (via
// `exit={{...}}` on a <motion.div>) has finished playing.
// motion.<tag> = Framer Motion's animated version of a normal HTML tag
// (motion.div behaves exactly like <div>, but understands the extra
// `initial`, `animate`, `exit`, and `transition` props used below).
import { motion, AnimatePresence } from 'framer-motion'
// lucide-react icon components — each one is just a small SVG wrapped as
// a React component, so we use them exactly like any other component:
// <Menu /> renders a hamburger icon, <X /> renders a close ("X") icon.
import { Menu, X } from 'lucide-react'
import { BRAND_NAME, NAV_LINKS } from '@/config/landingContent'
import { ROUTES } from '@/config/constants'

/**
 * useScrolled — a tiny custom hook that returns `true` once the page has
 * been scrolled down past `thresholdPx`, and `false` at the very top.
 *
 * WHY A CUSTOM HOOK INSTEAD OF INLINE CODE?
 * The "listen to scroll, clean up on unmount" logic is a few lines of
 * boilerplate. Wrapping it in a hook means PublicNavbar's own code below
 * just reads `const scrolled = useScrolled()` — one line, easy to follow.
 *
 * HOW IT WORKS:
 * - `window.addEventListener('scroll', ...)` is a BUILT-IN browser
 *   function that runs our callback every time the user scrolls.
 * - `{ passive: true }` tells the browser our scroll handler will never
 *   call `event.preventDefault()`, so the browser can keep scrolling
 *   smoothly without waiting for our JS to finish running first.
 * - The function returned from `useEffect` is its CLEANUP function —
 *   React calls it automatically when the component unmounts, so we
 *   remove the listener and don't leak memory.
 */
function useScrolled(thresholdPx = 24) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function handleScroll() {
      // window.scrollY = built-in browser property: how many pixels the
      // page has been scrolled down from the top.
      setScrolled(window.scrollY > thresholdPx)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [thresholdPx])

  return scrolled
}

/**
 * PublicNavbar — the full navigation bar component.
 * Takes no props: it reads everything it needs (brand name, nav links,
 * scroll state) itself, so any page can just render <PublicNavbar /> with
 * zero setup.
 */
export function PublicNavbar() {
  const scrolled = useScrolled()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  // Close the mobile menu automatically whenever the route changes (e.g.
  // the visitor taps "Contact" and gets navigated to /contact) — without
  // this, the slide-in menu would stay open on top of the new page.
  //
  // This is deliberately NOT done inside a useEffect. React's own guidance
  // ("you might not need an Effect") is that reacting to a prop/value
  // change by resetting some OTHER state is better done directly in the
  // render body like this — by remembering the last pathname we've
  // already reacted to (`lastPathname`) and comparing it on every render.
  // Calling setState here, during render, only actually happens on the
  // render where the pathname just changed (every render after that,
  // `location.pathname === lastPathname` is already true and nothing
  // happens) — React is specifically built to handle a component calling
  // setState on itself mid-render like this without an extra visible
  // render being shown to the user.
  const [lastPathname, setLastPathname] = useState(location.pathname)
  if (location.pathname !== lastPathname) {
    setLastPathname(location.pathname)
    setMobileOpen(false)
  }

  /**
   * handleNavClick — runs when a nav link is clicked.
   * Nav links point at "/#section" (see landingContent.js's NAV_LINKS).
   * If we're already ON the landing page, we don't want a full page
   * reload just to scroll down — instead we scroll smoothly to the
   * section ourselves and stop the browser's default jump-to-anchor
   * behaviour with `event.preventDefault()`.
   * If we're on a DIFFERENT page (e.g. /contact), we just let the link
   * navigate normally — react-router will load "/" and the browser will
   * jump to the anchor once it's loaded.
   */
  function handleNavClick(event, href) {
    const [path, hash] = href.split('#')
    const isLandingAnchor = hash && (path === '' || path === '/') && location.pathname === '/'

    if (isLandingAnchor) {
      event.preventDefault()
      // document.getElementById = built-in DOM function that finds the
      // element whose id="..." attribute matches the given string.
      const el = document.getElementById(hash)
      // scrollIntoView({ behavior: 'smooth' }) = built-in DOM function
      // that smoothly scrolls the page until this element is in view,
      // instead of jumping there instantly.
      el?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <header
      className={[
        // fixed + inset-x-0 + top-0: pin this bar to the top of the
        // viewport, full width, regardless of page scroll.
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        // Once scrolled, shrink the bar's own top/bottom padding a touch
        // and swap in a more solid, blurred background so text under it
        // doesn't show through as strongly. Before scrolling (at the very
        // top of the hero), keep it fully transparent so the hero visual
        // reads edge-to-edge.
        scrolled
          ? 'bg-white/70 backdrop-blur-xl border-b border-slate-900/10 py-2 shadow-sm'
          : 'bg-transparent border-b border-transparent py-4',
      ].join(' ')}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6">
        {/* Logo — always links back to the landing page */}
        <Link to={ROUTES.LANDING} className="flex shrink-0 items-center gap-2">
          <img src="/unicred-logo.png" alt={BRAND_NAME} className="h-8 w-8 drop-shadow-[0_0_6px_rgba(99,102,241,0.5)]" />
          <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
            {BRAND_NAME}
          </span>
        </Link>

        {/* Desktop nav links — hidden below the md breakpoint (768px) */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions — Sign in + Get started, hidden on mobile */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            to={ROUTES.LOGIN}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
          >
            Sign in
          </Link>
          <Link
            to={ROUTES.REGISTER_SCHOOL}
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-bold text-white shadow-[0_0_16px_rgba(99,102,241,0.35)] transition-all hover:shadow-[0_0_28px_rgba(99,102,241,0.55)] hover:-translate-y-0.5"
          >
            Get started →
          </Link>
        </div>

        {/* Mobile hamburger button — only visible below md breakpoint */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="flex items-center justify-center rounded-lg p-2 text-slate-700 md:hidden"
        >
          <Menu size={24} />
        </button>
      </div>

      {/*
        Mobile slide-in menu.
        AnimatePresence lets the backdrop + panel play an exit (slide back
        out / fade out) animation before being removed, instead of just
        vanishing the instant `mobileOpen` becomes false.
      */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop — tapping it also closes the menu */}
            <motion.div
              // initial = the styles this element starts at, right when it
              // first appears (invisible here — opacity 0).
              initial={{ opacity: 0 }}
              // animate = the styles it transitions TO once mounted.
              animate={{ opacity: 1 }}
              // exit = the styles it transitions to just before being
              // removed (fades back to invisible).
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
              aria-hidden="true"
            />
            {/* The sliding panel itself, anchored to the right edge */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              // A custom easing curve + duration, instead of Framer
              // Motion's default spring — gives a quick, deliberate slide.
              transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
              className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[80vw] flex-col gap-6 bg-white p-6 shadow-2xl md:hidden"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-extrabold text-slate-900">{BRAND_NAME}</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-2 text-slate-700"
                >
                  <X size={22} />
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.LOGIN)}
                  className="w-full rounded-lg border border-slate-200 py-3 text-sm font-semibold text-slate-700"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.REGISTER_SCHOOL)}
                  className="w-full rounded-lg bg-indigo-500 py-3 text-sm font-bold text-white shadow-[0_0_16px_rgba(99,102,241,0.35)]"
                >
                  Get started →
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}

export default PublicNavbar
