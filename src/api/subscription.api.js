// src/api/subscription.api.js
// ─────────────────────────────────────────────────────────────
// Admin subscription management — status, renewal, and invoices.
// All routes require a Bearer token with the admin role; apiClient's
// request interceptor attaches that automatically.
// ─────────────────────────────────────────────────────────────

import apiClient from '@/api/client'

// ── Current subscription status ────────────────────────────────
/**
 * fetchSubscription — plan, status, start/expiry date, days left.
 *
 * REQUEST  : GET /api/admin/subscription
 * RESPONSE : { success, data: { plan, status, startDate, expiryDate, daysLeft, ... } }
 *
 * @returns {Promise<Object>}
 */
export async function fetchSubscription() {
  const res = await apiClient.get('/api/admin/subscription')
  return res.data
}

// ── Renewal history timeline ─────────────────────────────────────
/**
 * fetchSubscriptionHistory — past renewals, in chronological order.
 *
 * REQUEST  : GET /api/admin/subscription/history
 * RESPONSE : { success, data: [{ id, plan, amount, renewedAt, ... }] }
 *
 * @returns {Promise<Object>}
 */
export async function fetchSubscriptionHistory() {
  const res = await apiClient.get('/api/admin/subscription/history')
  return res.data
}

// ── Start a renewal payment ───────────────────────────────────────
/**
 * createRenewOrder — opens a Razorpay order for renewing into the
 * given plan. Same shape as registration's create-order: the response
 * carries the Razorpay key id, so the frontend never hardcodes it.
 *
 * REQUEST  : POST /api/admin/subscription/renew-order
 *   Body   : { planId }
 * RESPONSE : { success, data: { razorpayOrderId, amount, currency, razorpayKeyId } }
 *
 * @param {number|string} planId
 * @returns {Promise<Object>}
 */
export async function createRenewOrder(planId) {
  const res = await apiClient.post('/api/admin/subscription/renew-order', { planId })
  return res.data
}

// ── Verify a renewal payment ──────────────────────────────────────
/**
 * verifyRenewal — sends Razorpay's signed callback fields to the
 * backend, which verifies the signature and extends the subscription.
 *
 * REQUEST  : POST /api/admin/subscription/renew-verify
 *   Body   : { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * RESPONSE : { success, data: { ...updated subscription } }
 *
 * @param {{razorpay_order_id:string, razorpay_payment_id:string, razorpay_signature:string}} payload
 * @returns {Promise<Object>}
 */
export async function verifyRenewal(payload) {
  const res = await apiClient.post('/api/admin/subscription/renew-verify', payload)
  return res.data
}

// ── Invoices ───────────────────────────────────────────────────────
/**
 * fetchInvoices — paginated invoice list.
 *
 * REQUEST  : GET /api/admin/invoices?page=&limit=
 * RESPONSE : { success, data: [...], pagination: { page, totalPages, total } }
 *
 * @param {{page?:number, limit?:number}} params
 * @returns {Promise<Object>}
 */
export async function fetchInvoices(params = {}) {
  const res = await apiClient.get('/api/admin/invoices', { params })
  return res.data
}

/**
 * fetchInvoiceById — single invoice's full detail.
 *
 * REQUEST  : GET /api/admin/invoices/:id
 * RESPONSE : { success, data: { ...invoice detail } }
 *
 * @param {number|string} id
 * @returns {Promise<Object>}
 */
export async function fetchInvoiceById(id) {
  const res = await apiClient.get(`/api/admin/invoices/${id}`)
  return res.data
}

/**
 * downloadInvoicePdf — streams the invoice PDF as a binary blob so it
 * can be saved in-browser without navigating away from the SPA.
 *
 * REQUEST  : GET /api/admin/invoices/:id/download
 * RESPONSE : binary PDF stream
 *
 * @param {number|string} id
 * @returns {Promise<Blob>}
 */
export async function downloadInvoicePdf(id) {
  const res = await apiClient.get(`/api/admin/invoices/${id}/download`, {
    responseType: 'blob', // tells Axios to hand back a Blob instead of trying to parse JSON
  })
  return res.data
}
