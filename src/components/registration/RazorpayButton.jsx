// src/components/registration/RazorpayButton.jsx
// ─────────────────────────────────────────────────────────────
// Reusable "Pay now" button that opens the REAL Razorpay Checkout
// popup. Used by both the registration wizard (Step 5) and the admin
// subscription renewal flow — both just need to hand it an order and
// listen for success/dismiss.
//
// The order (razorpayOrderId, amount, currency, razorpayKeyId) always
// comes from the backend — this component never invents or hardcodes
// a Razorpay key.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { openRazorpayCheckout } from '@/utils/razorpay'

/**
 * RazorpayButton
 *
 * @param {Object} props
 * @param {{razorpayOrderId:string, amount:number, currency:string, keyId:string}} props.order
 *        - Order details returned by the backend's create-order / renew-order endpoint
 *          (confirmed field names — see handleClick below for the small fallback
 *          kept in case a future response shape changes them).
 * @param {{name?:string, email?:string, contact?:string}} [props.prefill]
 * @param {string}  [props.description]  - Line shown inside the Razorpay popup
 * @param {(response:{razorpay_order_id:string, razorpay_payment_id:string, razorpay_signature:string}) => void} props.onSuccess
 *        - Called once Razorpay confirms the payment (still needs backend verification after this)
 * @param {() => void} [props.onDismiss] - Called if the user closes the popup without paying
 * @param {(message:string) => void} [props.onError] - Called if the checkout script itself fails to load/open
 * @param {boolean} [props.disabled]
 * @param {React.ReactNode} [props.children] - Button label (default: "Pay now")
 */
export function RazorpayButton({
  order,
  prefill = {},
  description = '',
  onSuccess,
  onDismiss,
  onError,
  disabled = false,
  children,
}) {
  // Tracks whether the Razorpay popup is currently open/loading, so we
  // can disable the button and show a spinner instead of letting the
  // user click "Pay" twice and open two popups.
  const [opening, setOpening] = useState(false)

  async function handleClick() {
    if (!order) return
    setOpening(true)

    // Field names confirmed against the backend (registration.controller.js /
    // subscription.controller.js's create-order handlers both document
    // "RETURNS: { razorpayOrderId, amount (paise), currency, keyId }") — the
    // key id field is `keyId`, NOT `razorpayKeyId`. Kept as the first
    // fallback anyway in case a future response shape changes it back.
    const keyId    = order.keyId ?? order.razorpayKeyId ?? order.key
    const orderId  = order.razorpayOrderId ?? order.orderId ?? order.order_id
    const amount   = order.amount
    const currency = order.currency || 'INR'

    try {
      await openRazorpayCheckout({
        keyId,
        orderId,
        amount,
        currency,
        description,
        prefill,
        onSuccess: (response) => {
          setOpening(false)
          onSuccess(response)
        },
        onDismiss: () => {
          setOpening(false)
          if (onDismiss) onDismiss()
        },
      })
    } catch (err) {
      setOpening(false)
      if (onError) onError(err.message || 'Could not open the payment window. Please try again.')
    }
  }

  return (
    <Button
      variant="primary"
      size="lg"
      fullWidth
      loading={opening}
      loadingText="Opening secure checkout…"
      disabled={disabled || !order}
      onClick={handleClick}
    >
      {children || 'Pay now'}
    </Button>
  )
}

export default RazorpayButton
