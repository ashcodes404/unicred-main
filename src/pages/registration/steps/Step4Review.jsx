// src/pages/registration/steps/Step4Review.jsx
// ─────────────────────────────────────────────────────────────
// Registration wizard — Step 4: review everything + optional coupon.
//
// Fetches the combined summary from GET /api/registration/review/:tempId
// (school + admin + plan + amount). If the tempId has expired (the
// backend's 30-minute window passed), the review call 404s — we catch
// that and send the user back to Step 1 to restart cleanly.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CardLoader } from '@/components/ui/Loader'
import { CouponInput } from '@/components/registration/CouponInput'
import { useReview, registrationError } from '@/hooks/useRegistration'

/**
 * formatMoney — "₹1,499.00" style formatting for the price breakdown.
 * @param {number} n
 */
function formatMoney(n) {
  return `₹${(Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/**
 * SummaryRow — a label/value pair used inside the review cards.
 */
function SummaryRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0' }}>
      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right' }}>{value ?? '—'}</span>
    </div>
  )
}

/**
 * SummaryCard — flat card wrapper with a title, used for School/Admin/Plan.
 */
function SummaryCard({ title, children }) {
  return (
    <div className="flat-card" style={{ padding: '18px 20px' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

const GST_RATE = 0.18 // 18% GST, split evenly as CGST 9% + SGST 9%

/**
 * computeBreakdown — builds the price-preview shown on this screen.
 *
 * This is DISPLAY ONLY. It is never sent to the backend — the Razorpay
 * order created in Step 5 (create-order) is computed server-side and is
 * the actual source of truth for what gets charged. This just gives the
 * user a preview before they get there.
 *
 * Two sources, same output shape:
 *   - No coupon applied: base price comes from review.plan.amount, and
 *     GST is computed locally at 18%.
 *   - Coupon applied: /apply-coupon already returned the real discounted
 *     breakdown, computed server-side, so we use those numbers directly
 *     instead of recomputing the discount or tax ourselves. Field names
 *     confirmed against the backend (registration.service.js's
 *     applyCoupon()): { originalBaseAmount, discountAmount, discountedBase,
 *     gstRate, cgstAmount, sgstAmount, totalAmount }.
 *
 * @param {Object} review            - the /review/:tempId payload
 * @param {Object|null} couponBreakdown - the /apply-coupon payload, if applied
 * @returns {{subtotal:number, discount:number, cgst:number, sgst:number, gst:number, total:number}}
 */
function computeBreakdown(review, couponBreakdown) {
  if (couponBreakdown) {
    const cgst = Number(couponBreakdown.cgstAmount) || 0
    const sgst = Number(couponBreakdown.sgstAmount) || 0
    return {
      subtotal: Number(couponBreakdown.originalBaseAmount) || 0,
      discount: Number(couponBreakdown.discountAmount) || 0,
      cgst,
      sgst,
      gst: cgst + sgst,
      total: Number(couponBreakdown.totalAmount) || 0,
    }
  }

  const base = Number(review?.plan?.amount) || 0
  const gst  = base * GST_RATE

  return {
    subtotal: base,
    discount: 0,
    cgst: gst / 2,
    sgst: gst / 2,
    gst,
    total: base + gst,
  }
}

/**
 * Step4Review
 *
 * @param {Object} props
 * @param {string} props.tempId
 * @param {() => void} props.onNext
 * @param {() => void} props.onBack
 * @param {(message: string) => void} props.onRestart - Called when the tempId has expired
 */
export function Step4Review({ tempId, onNext, onBack, onRestart }) {
  const { data: review, isLoading, isError, error } = useReview(tempId)

  // If a coupon was applied, this holds the discounted breakdown returned
  // by /apply-coupon; otherwise we fall back to the review's own `amount`.
  const [couponBreakdown, setCouponBreakdown] = useState(null)

  // If the review call fails because the tempId expired (404), kick the
  // user back to Step 1 with an explanatory message instead of a dead end.
  useEffect(() => {
    if (!isError) return
    const { message, expired } = registrationError(error)
    if (expired) onRestart('Your registration session expired after 30 minutes. Please start again.')
    else onRestart(message)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError])

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <CardLoader lines={3} />
        <CardLoader lines={3} />
      </div>
    )
  }

  if (isError || !review) return null // onRestart above will navigate away

  const breakdown = computeBreakdown(review, couponBreakdown)

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        Review your registration
      </h2>
      <p style={{ margin: '0 0 24px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        Double-check everything below before proceeding to payment.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
        <SummaryCard title="School">
          <SummaryRow label="Name" value={review.school?.name} />
          <SummaryRow label="Email" value={review.school?.email} />
          <SummaryRow label="Phone" value={review.school?.phone} />
          <SummaryRow label="City" value={review.school?.city} />
        </SummaryCard>

        <SummaryCard title="Admin">
          <SummaryRow label="Name" value={review.admin?.name} />
          <SummaryRow label="Email" value={review.admin?.email} />
          <SummaryRow label="Phone" value={review.admin?.phone} />
        </SummaryCard>

        <SummaryCard title="Plan">
          <SummaryRow label="Plan" value={review.plan?.name} />
          <SummaryRow label="Duration" value={review.plan?.durationMonths ? `${review.plan.durationMonths} month(s)` : '—'} />
          <SummaryRow label="Price" value={formatMoney(review.plan?.amount)} />
        </SummaryCard>
      </div>

      {/* Coupon code */}
      <div style={{ marginBottom: 20 }}>
        <CouponInput tempId={tempId} onApplied={setCouponBreakdown} />
      </div>

      {/* Price breakdown — preview only; the Razorpay order in the next
          step is computed server-side and is the real charge amount. */}
      <div className="flat-card" style={{ padding: '18px 20px', marginBottom: 8 }}>
        <SummaryRow label="Subtotal" value={formatMoney(breakdown.subtotal)} />
        {breakdown.discount > 0 && (
          <SummaryRow label="Discount" value={`− ${formatMoney(breakdown.discount)}`} />
        )}
        <SummaryRow label="CGST (9%)" value={formatMoney(breakdown.cgst)} />
        <SummaryRow label="SGST (9%)" value={formatMoney(breakdown.sgst)} />
        <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: 8, paddingTop: 10, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>Total due</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-accent)', fontFamily: 'var(--font-display)' }}>
            {formatMoney(breakdown.total)}
          </span>
        </div>
      </div>
      <p style={{ margin: '0 0 24px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        This is an estimate. The exact amount charged is confirmed by Razorpay at checkout.
      </p>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <Button variant="primary" size="lg" onClick={onNext}>
          Proceed to payment →
        </Button>
      </div>
    </div>
  )
}

export default Step4Review
