// src/pages/landing/sections/SectionReveal.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// A small reusable wrapper that fades an element up into view the first
// time it scrolls into the viewport. Every landing-page section uses this
// instead of each one re-writing the same Framer Motion animation props
// — that would be the same few lines copy-pasted a dozen times, which is
// exactly the kind of duplication we want to avoid.
//
// HOW FRAMER MOTION'S "WHILE IN VIEW" ANIMATION WORKS
// `motion.div` is Framer Motion's animated version of a plain <div>.
// `initial={{...}}` sets its starting styles (invisible + shifted down a
// little). `whileInView={{...}}` tells it "animate to THESE styles as
// soon as this element scrolls into the browser's viewport" — Framer
// Motion handles the scroll-detection internally, so we don't need to
// write our own IntersectionObserver code (the old Landing.jsx did this
// by hand; Framer Motion replaces that entirely).
// `viewport={{ once: true }}` means this animation only plays the FIRST
// time it enters view — scrolling back up and down again won't replay
// it, which avoids a distracting "flashing" effect on re-scroll.
// ─────────────────────────────────────────────────────────────

import { motion } from 'framer-motion'

/**
 * SectionReveal
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children  - Content to reveal
 * @param {number} [props.delay]            - Seconds to wait before starting (for staggering multiple items)
 * @param {string}  [props.className]        - Extra Tailwind classes passed through to the wrapping div
 * @param {'up'|'left'|'right'} [props.direction] - Which direction the content slides in from
 */
export function SectionReveal({ children, delay = 0, className = '', direction = 'up' }) {
  // The starting (hidden) position depends on the requested direction —
  // e.g. direction="left" starts the element shifted right and slides it
  // left into place.
  const offset =
    direction === 'left' ? { x: 24 } : direction === 'right' ? { x: -24 } : { y: 24 }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default SectionReveal
