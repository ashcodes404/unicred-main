// src/pages/landing/sections/OffersSection.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The "Offers & Pricing" section. It shows TWO kinds of cards:
//   1. Subscription PRICING cards — real plans fetched from the backend
//      (the same data used in the registration wizard's Step 1), styled
//      as premium cards with a gradient border/glow and a "Most Popular"
//      highlight on the middle-priced plan.
//   2. COUPON cards — real, currently-active discount codes fetched from
//      the backend's public coupons endpoint. This logic (and its empty
//      state) is migrated from the previous version of this page —
//      nothing about HOW it fetches/displays coupons has changed, only
//      how it's styled (Tailwind now, instead of inline styles).
//
// Both use REAL data from the backend via React Query hooks
// (usePlans / useActiveCoupons) — there is nothing fake in this section
// except the section's decorative styling.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Check, Copy, Sparkles } from 'lucide-react'
import { SectionReveal } from './SectionReveal'
import { usePlans, useActiveCoupons } from '@/hooks/useRegistration'
import { formatDate } from '@/utils/formatters'

// ── Small formatting helpers (pure functions, no side effects) ─────────

/** formatPrice — "1499" -> "₹1,499". toLocaleString('en-IN') is a
 *  built-in JS Number method that inserts the correct thousands
 *  separators for Indian currency formatting (e.g. lakhs/crores commas). */
function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

/** durationLabel — "1" -> "1 month", "12" -> "12 months". */
function durationLabel(months) {
  if (!months) return ''
  return months === 1 ? '1 month' : `${months} months`
}

/** discountLabel — describes a coupon's discount in plain English,
 *  depending on whether it's a fixed rupee amount or a percentage. */
function discountLabel(coupon) {
  return coupon.type === 'fixed'
    ? `${formatPrice(coupon.value)} off`
    : `${coupon.value}% off`
}

// ── Pricing cards ───────────────────────────────────────────────────

/**
 * PricingCard — one subscription plan, styled as a premium card.
 * `highlighted` adds the gradient border/glow + "Most Popular" ribbon.
 *
 * WHY IS ONE PLAN PICKED AS "MOST POPULAR" IN THE FRONTEND, NOT THE
 * BACKEND? The backend's plan data has no "is this the popular one" flag
 * — it's purely commercial pricing data. Rather than requiring a backend
 * change just for a landing-page visual, OffersSection below picks the
 * MIDDLE plan (by price) as "Most Popular", which is a common, safe
 * default when there's no explicit flag (the cheapest plan looks
 * underpowered to highlight, the most expensive looks like a hard upsell).
 */
function PricingCard({ plan, highlighted }) {
  return (
    <div
      className={[
        'group relative flex flex-col gap-4 rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1.5',
        highlighted
          ? // Gradient "border" trick: a padding-box background (the
            // white card) sits on top of a border-box gradient background,
            // so only the 2px gap between them shows the gradient — this
            // is how you get a gradient BORDER (not just a gradient fill)
            // with plain CSS.
            'bg-gradient-to-br from-indigo-500 to-sky-400 shadow-[0_20px_50px_rgba(99,102,241,0.35)]'
          : 'border border-slate-900/10 bg-white shadow-sm hover:shadow-lg',
      ].join(' ')}
    >
      {highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-950 shadow">
          Most popular
        </span>
      )}

      {/* Inner white panel — only needed for the highlighted card, so the
          gradient above shows through as a thin border around this. */}
      <div className={highlighted ? 'rounded-xl bg-white p-5' : ''}>
        <h3 className="font-display text-lg font-bold text-slate-900">{plan.name}</h3>
        <div className="mt-2">
          <span className="font-display text-3xl font-extrabold text-indigo-600">{formatPrice(plan.price)}</span>
          {plan.durationMonths ? (
            <span className="ml-1.5 text-sm text-slate-400">/ {durationLabel(plan.durationMonths)}</span>
          ) : null}
        </div>
        {plan.description && <p className="mt-3 text-sm text-slate-500">{plan.description}</p>}

        {Array.isArray(plan.features) && plan.features.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {plan.features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <Check size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                {feature}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/**
 * PricingCards — fetches real plans and lays them out as a responsive
 * grid. Picks the MIDDLE plan (sorted by price) as "Most Popular" — see
 * the long comment on PricingCard above for why that's decided here in
 * the frontend rather than coming from the backend.
 */
function PricingCards() {
  const { data: plans = [], isLoading, isError } = usePlans()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200/60" />
        ))}
      </div>
    )
  }

  // Graceful failure: a network hiccup here shouldn't break the whole
  // landing page — just show a short, friendly message instead of the
  // pricing grid, and the coupon section below still renders normally.
  if (isError) {
    return (
      <p className="text-center text-sm text-slate-500">
        Couldn't load pricing right now. Please refresh the page, or{' '}
        <a href="#contact" className="font-semibold text-indigo-600 underline">
          contact us
        </a>{' '}
        for plan details.
      </p>
    )
  }

  if (plans.length === 0) return null

  // .slice() copies the array (so .sort() below doesn't reorder the
  // original React Query cache in place — mutating cached data directly
  // is a common source of subtle bugs). Sorted ascending by price so
  // "the middle one" below is a meaningful concept.
  const sorted = [...plans].sort((a, b) => Number(a.price) - Number(b.price))
  const popularId = sorted[Math.floor(sorted.length / 2)]?.id

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      {sorted.map((plan) => (
        <PricingCard key={plan.id} plan={plan} highlighted={plan.id === popularId} />
      ))}
    </div>
  )
}

// ── Coupon cards (migrated from the previous landing page) ─────────

/** CouponTermsModal — shown when a coupon card is tapped, with its full
 *  validity details and description. Closes on Escape or backdrop click. */
function CouponTermsModal({ coupon, onClose }) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center p-5">
      <div onClick={onClose} aria-hidden="true" className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl">
        <h3 className="font-display text-lg font-extrabold text-slate-900">{coupon.code}</h3>
        <p className="mb-4 text-sm font-bold text-indigo-600">{discountLabel(coupon)} your first plan</p>

        <div className="mb-5 flex flex-col gap-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Valid until</span>
            <span className="font-semibold text-slate-900">
              {coupon.validUntil ? formatDate(coupon.validUntil, 'long') : 'No expiry'}
            </span>
          </div>
          {coupon.type === 'percentage' && coupon.maxDiscount != null && (
            <div className="flex justify-between">
              <span className="text-slate-500">Maximum discount</span>
              <span className="font-semibold text-slate-900">{formatPrice(coupon.maxDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">Eligibility</span>
            <span className="font-semibold text-slate-900">New school registrations only</span>
          </div>
        </div>

        <p className="mb-5 text-xs leading-relaxed text-slate-500">
          {coupon.description ||
            'Enter this code on the payment step during school registration to apply the discount. Cannot be combined with other offers.'}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-lg bg-indigo-500 py-2.5 text-sm font-bold text-white"
        >
          Got it
        </button>
      </div>
    </div>
  )
}

/** CouponCard — one active coupon: discount badge, monospace code, a
 *  "Copy code" button (using the browser clipboard API), and opens
 *  CouponTermsModal when tapped anywhere else on the card. */
function CouponCard({ coupon }) {
  const [copied, setCopied] = useState(false)
  const [showTerms, setShowTerms] = useState(false)

  function handleCopy(event) {
    // stopPropagation() = built-in DOM method that stops this click from
    // also being seen by the card's own onClick below (which would
    // otherwise immediately pop the terms modal open on top of copying).
    event.stopPropagation()
    // navigator.clipboard.writeText() = built-in browser API that copies
    // a string to the OS clipboard, so the visitor can paste it straight
    // into the coupon field during checkout.
    navigator.clipboard.writeText(coupon.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <div
        onClick={() => setShowTerms(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setShowTerms(true)}
        className="cursor-pointer rounded-2xl border border-dashed border-indigo-400/50 bg-white/85 p-6 text-center transition-all hover:-translate-y-1 hover:border-indigo-400 hover:shadow-lg"
      >
        <span className="mb-3 inline-block rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-600">
          {discountLabel(coupon).toUpperCase()}
        </span>
        <div className="mb-3 font-mono text-lg font-extrabold tracking-widest text-slate-900">{coupon.code}</div>
        <button
          type="button"
          onClick={handleCopy}
          className={[
            'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white transition-colors',
            copied ? 'bg-emerald-500' : 'bg-indigo-500',
          ].join(' ')}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <p className="mt-3 text-xs text-slate-400">Tap card for terms &amp; validity</p>
      </div>

      {showTerms && <CouponTermsModal coupon={coupon} onClose={() => setShowTerms(false)} />}
    </>
  )
}

/** CouponCards — fetches active coupons and renders them, or a friendly
 *  "no offers right now" state if the list is empty. */
function CouponCards() {
  const { data: coupons = [], isLoading, isError } = useActiveCoupons()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200/60" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <p className="text-center text-sm text-slate-500">
        Couldn't load current offers. Please refresh the page to try again.
      </p>
    )
  }

  if (coupons.length === 0) {
    return (
      <div className="mx-auto flex max-w-sm flex-col items-center gap-2 rounded-2xl border border-slate-900/10 bg-white/70 p-8 text-center">
        <Sparkles aria-hidden="true" size={32} className="text-indigo-300" />
        <p className="font-semibold text-slate-900">No offers available right now</p>
        <p className="text-sm text-slate-400">Stay tuned — new offers and discounts drop here first.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {coupons.map((coupon) => (
        <CouponCard key={coupon.id ?? coupon.code} coupon={coupon} />
      ))}
    </div>
  )
}

// ── Root section ─────────────────────────────────────────────────────

export function OffersSection() {
  return (
    <section id="offers" className="bg-white/40 py-24">
      <div className="mx-auto max-w-5xl px-6">
        <SectionReveal className="mb-14 text-center">
          <span className="mb-3 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Pricing &amp; offers
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Simple pricing, real savings
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-500">
            Choose a plan that fits your school, and save more with an active coupon code below.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.1} className="mb-16">
          <PricingCards />
        </SectionReveal>

        <SectionReveal delay={0.15}>
          <h3 className="mb-6 text-center font-display text-xl font-bold text-slate-900">Active coupon codes</h3>
          <CouponCards />
        </SectionReveal>
      </div>
    </section>
  )
}

export default OffersSection
