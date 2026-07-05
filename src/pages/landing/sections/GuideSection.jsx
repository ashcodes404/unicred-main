// src/pages/landing/sections/GuideSection.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The "Guide to the App" section — a VISUAL walkthrough of how the
// product works, split by audience (Schools / Students / Faculty & HOD)
// using a segmented-control style tab switcher. Whichever audience is
// selected, we show a small auto-advancing "carousel" of steps: an image
// placeholder + a title + a one-line caption, with a smooth crossfade
// between steps.
//
// All the actual step content (titles, captions, image paths) lives in
// src/config/landingContent.js's APP_GUIDE object, keyed by audience —
// this file only decides how to DISPLAY that data.
//
// WHY A "PLACEHOLDER" GRAPHIC INSTEAD OF A REAL <img>?
// No real product screenshots exist yet. Rather than pointing <img> tags
// at image files that don't exist (which would show the browser's
// broken-image icon — the opposite of "professional"), GuidePlaceholder
// below renders a clean, clearly-labelled placeholder graphic using only
// CSS/SVG. When real screenshots are ready:
//   1. Save each screenshot into public/guide-placeholders/ at the path
//      already listed in that step's `image` field in landingContent.js.
//   2. In the JSX below, replace <GuidePlaceholder step={step} /famous>
//      with <img src={step.image} alt={step.title} className="..." />.
// That's the only change needed — nothing else in this file has to move.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ImageIcon } from 'lucide-react'
import { SectionReveal } from './SectionReveal'
import { APP_GUIDE } from '@/config/landingContent'

// Object.keys(APP_GUIDE) = built-in JS function that returns an array of
// an object's own property names — here, ['schools', 'students', 'faculty'].
// We compute this once, outside the component, since APP_GUIDE never
// changes while the app is running.
const AUDIENCE_KEYS = Object.keys(APP_GUIDE)

/**
 * GuidePlaceholder — a clearly-labelled stand-in for a real product
 * screenshot. Shows a photo icon, the word "Screenshot placeholder", and
 * the step's title, on a soft gradient card — so it reads as intentional
 * design, not a broken image.
 */
function GuidePlaceholder({ step }) {
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-indigo-300 bg-gradient-to-br from-indigo-50 to-sky-50 p-8 text-center">
      <ImageIcon aria-hidden="true" size={36} className="text-indigo-300" />
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Screenshot placeholder</p>
      <p className="font-display text-sm font-bold text-slate-600">{step.title}</p>
    </div>
  )
}

/**
 * useAutoAdvance — a small custom hook that increments a step index every
 * `intervalMs` milliseconds, looping back to 0 after the last step. Used
 * to auto-play the guide carousel so visitors don't have to click
 * anything to see the whole walkthrough, while still allowing manual
 * control (see the dot buttons below, which just call `setStepIndex`
 * directly and this effect's timer simply continues from wherever the
 * visitor left it).
 *
 * NOTE: this hook does NOT need to handle "the audience tab changed"
 * itself — see GuideCarousel below, which is remounted fresh (via a
 * changing `key` prop) every time the audience changes. A fresh mount
 * means this hook's `useState(0)` naturally starts over at 0 on its own,
 * with no extra effect required to force a reset.
 */
function useAutoAdvance(stepCount, intervalMs = 4000) {
  const [stepIndex, setStepIndex] = useState(0)

  useEffect(() => {
    // setInterval = built-in browser function that repeatedly calls our
    // function every `intervalMs` milliseconds, forever, until cleared.
    const id = setInterval(() => {
      // Using the "updater function" form of setState — (prev) => ... —
      // guarantees we always advance from the LATEST index, even though
      // this callback was created once when the interval started.
      setStepIndex((prev) => (prev + 1) % stepCount)
    }, intervalMs)
    // clearInterval = built-in browser function that stops a running
    // interval. Returned as this effect's cleanup so the OLD timer is
    // destroyed whenever stepCount/intervalMs change or this component
    // unmounts — without this we'd stack up multiple timers all firing.
    return () => clearInterval(id)
  }, [stepCount, intervalMs])

  return [stepIndex, setStepIndex]
}

/**
 * GuideCarousel — the actual step display + dots for ONE audience's
 * steps. Pulled out into its own component (rather than living directly
 * inside GuideSection) specifically so GuideSection can give it a `key`
 * prop that changes whenever the audience tab changes (see the render
 * call below: <GuideCarousel key={audience} .../>). Changing an
 * element's `key` tells React "treat this as a brand new element" — it
 * throws away the old instance (and its state) completely and mounts a
 * fresh one, which is exactly the reset-to-step-0 behaviour we want when
 * switching tabs, achieved with no manual "watch for a change and reset
 * state" effect at all.
 */
function GuideCarousel({ steps }) {
  const [stepIndex, setStepIndex] = useAutoAdvance(steps.length)
  const activeStep = steps[stepIndex]

  return (
    <>
      {/* Step display: image placeholder on one side, title+caption on
          the other. AnimatePresence + mode="wait" makes the OLD step
          fully fade out before the NEW one fades in, instead of both
          overlapping mid-transition. `key={stepIndex}` is what tells
          Framer Motion "this is a brand new element" every time the step
          changes, which is what triggers the exit/enter animation
          (React/Framer Motion treat a changed `key` as swap-out-the-old-
          element, swap-in-a-new-one). */}
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={`image-${stepIndex}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            <GuidePlaceholder step={activeStep} />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={`text-${stepIndex}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-500">
              Step {stepIndex + 1} of {steps.length}
            </p>
            <h3 className="font-display text-2xl font-bold text-slate-900">{activeStep.title}</h3>
            <p className="mt-3 text-slate-500">{activeStep.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Step dots — clicking one jumps straight to that step. The
          currently-active dot is wider/coloured so its position in the
          sequence is obvious at a glance. */}
      <div className="mt-8 flex justify-center gap-2">
        {steps.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStepIndex(i)}
            aria-label={`Go to step ${i + 1}`}
            className={[
              'h-2 rounded-full transition-all',
              i === stepIndex ? 'w-6 bg-indigo-500' : 'w-2 bg-slate-300 hover:bg-slate-400',
            ].join(' ')}
          />
        ))}
      </div>
    </>
  )
}

export function GuideSection() {
  const [audience, setAudience] = useState(AUDIENCE_KEYS[0])
  const steps = APP_GUIDE[audience].steps

  return (
    <section id="guide" className="py-24">
      <div className="mx-auto max-w-5xl px-6">
        <SectionReveal className="mb-12 text-center">
          <span className="mb-3 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Guide
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            See how it works
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-500">
            One platform, three very different day-to-day experiences. Pick an audience to see their walkthrough.
          </p>
        </SectionReveal>

        {/* Audience tabs — a segmented control. Clicking one switches
            `audience`, which changes `steps`, which — because GuideCarousel
            is keyed by `audience` below — makes React mount a fresh
            GuideCarousel instance starting back at step 0. */}
        <SectionReveal delay={0.1} className="mb-10 flex justify-center">
          <div className="inline-flex rounded-full border border-slate-900/10 bg-white p-1 shadow-sm">
            {AUDIENCE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setAudience(key)}
                className={[
                  'rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:px-5',
                  audience === key ? 'bg-indigo-500 text-white shadow' : 'text-slate-500 hover:text-slate-900',
                ].join(' ')}
              >
                {APP_GUIDE[key].label}
              </button>
            ))}
          </div>
        </SectionReveal>

        <GuideCarousel key={audience} steps={steps} />
      </div>
    </section>
  )
}

export default GuideSection
