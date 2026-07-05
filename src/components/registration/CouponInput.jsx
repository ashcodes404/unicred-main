// src/components/registration/CouponInput.jsx
// ─────────────────────────────────────────────────────────────
// Optional coupon-code box shown on the registration Review step.
// Calls POST /api/registration/apply-coupon and reports the returned
// discounted price breakdown back up to the parent via onApplied, so
// the parent can render the price summary (it owns the "source of
// truth" price, this component only triggers the recalculation).
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useApplyCoupon } from '@/hooks/useRegistration'
import { parseApiError } from '@/utils/errorHandler'

/**
 * CouponInput
 *
 * @param {Object} props
 * @param {string} props.tempId               - Current registration's tempId
 * @param {(breakdown: Object|null) => void} props.onApplied
 *        - Called with the discounted price breakdown on success,
 *          or null if the user removes an already-applied coupon.
 */
export function CouponInput({ tempId, onApplied }) {
  const [code, setCode]           = useState('')
  const [error, setError]         = useState('')
  const [appliedCode, setApplied] = useState('') // the code currently in effect, once accepted

  const { mutate: applyCoupon, isPending } = useApplyCoupon()

  function handleApply(e) {
    e.preventDefault()
    if (!code.trim()) { setError('Enter a coupon code.'); return }
    setError('')

    applyCoupon(
      { tempId, code: code.trim().toUpperCase() },
      {
        onSuccess: (res) => {
          setApplied(code.trim().toUpperCase())
          onApplied(res.data)
        },
        onError: (err) => {
          const { message } = parseApiError(err)
          setError(message)
        },
      }
    )
  }

  function handleRemove() {
    setApplied('')
    setCode('')
    setError('')
    onApplied(null) // tells the parent to fall back to the un-discounted price
  }

  // ── Already applied — show a confirmation row instead of the form ──
  if (appliedCode) {
    return (
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
          background: 'var(--success-light)', border: '1px solid rgba(52,211,153,0.3)',
          borderRadius: 'var(--radius-sm)', padding: '10px 14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--success)' }}>
            Coupon "{appliedCode}" applied
          </span>
        </div>
        <button
          type="button"
          onClick={handleRemove}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', textDecoration: 'underline' }}
        >
          Remove
        </button>
      </div>
    )
  }

  // ── Form: code input + apply button ─────────────────────────────
  return (
    <form onSubmit={handleApply} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <div style={{ flex: 1 }}>
        <Input
          placeholder="Have a coupon code? (optional)"
          value={code}
          onChange={(e) => { setCode(e.target.value); setError('') }}
          error={error}
          disabled={isPending}
          maxLength={64}
        />
      </div>
      <Button type="submit" variant="secondary" loading={isPending} loadingText="Applying…" disabled={!code.trim()}>
        Apply
      </Button>
    </form>
  )
}

export default CouponInput
