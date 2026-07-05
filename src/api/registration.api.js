// src/api/registration.api.js
// ─────────────────────────────────────────────────────────────
// Public "school registration" flow — no auth token required.
// This is how a brand-new school signs up for Unicred: pick a plan,
// fill in school + admin details, review, pay, and land on the
// login page with a working admin account.
//
// Every call here goes through apiClient (same shared Axios instance
// as the rest of the app) so baseURL/timeout config stays consistent —
// but since the user isn't logged in yet, no Bearer token exists to
// attach, so these naturally travel as anonymous requests.
// ─────────────────────────────────────────────────────────────

import apiClient from '@/api/client'

const BASE = '/api/registration'

// ── Step 1: list subscription plans ───────────────────────────
/**
 * fetchPlans — gets every subscription plan a school can choose from.
 *
 * REQUEST  : GET /api/registration/plans
 * RESPONSE : { success, message, data: { plans: [{ id, name, price, durationMonths, ... }] } }
 *   Note: the array is nested at `data.plans`, not `data` itself —
 *   see usePlans() in hooks/useRegistration.js for the unwrap.
 *
 * @returns {Promise<Object>} full { success, message, data } envelope
 */
export async function fetchPlans() {
  const res = await apiClient.get(`${BASE}/plans`)
  return res.data
}

// ── Public offers/coupons for the landing page ──────────────────
/**
 * fetchActiveCoupons — publicly-visible coupon codes shown on the landing
 * page's "Offers & Coupons" section, before anyone has logged in.
 *
 * The original backend spec only had an admin-authenticated
 * `GET /api/admin/coupons` (which this app's admin can no longer reach, by
 * design — see roleConfig.js). This public GET /api/registration/coupons
 * route was added to unicred-backend specifically to power this landing
 * page section — see registration.routes.js / registration.controller.js /
 * coupon.service.js's listActiveCoupons() there.
 *
 * REQUEST  : GET /api/registration/coupons
 * RESPONSE : { success, message, data: { coupons: [{ id, code, description,
 *   type: 'percentage'|'fixed', value, maxDiscount, maxUses, validFrom,
 *   validUntil }] } } — already filtered server-side to active,
 *   currently-valid, not-yet-exhausted coupons only.
 *
 * @returns {Promise<Object>} full { success, message, data } envelope
 */
export async function fetchActiveCoupons() {
  const res = await apiClient.get(`${BASE}/coupons`)
  return res.data
}

// ── Step 2: submit school details ──────────────────────────────
/**
 * submitSchoolDetails — sends the school's info plus the chosen plan.
 * The backend creates a temporary (30-min) registration record and
 * hands back a tempId that every following step must include.
 *
 * REQUEST  : POST /api/registration/school-details
 *   Body   : { ...school fields, selectedPlan }
 * RESPONSE : { success, data: { tempId } }
 *
 * @param {Object} schoolDetails - form fields + selectedPlan (plan id)
 * @returns {Promise<Object>}
 */
export async function submitSchoolDetails(schoolDetails) {
  const res = await apiClient.post(`${BASE}/school-details`, schoolDetails)
  return res.data
}

// ── Step 3: submit admin (first user) details ──────────────────
/**
 * submitAdminDetails — the person who will log in as this school's Admin.
 *
 * REQUEST  : POST /api/registration/admin-details
 *   Body   : { tempId, name, email, phone, password }
 * RESPONSE : { success, data: { ... } }
 *
 * @param {{tempId:string, name:string, email:string, phone:string, password:string}} adminDetails
 * @returns {Promise<Object>}
 */
export async function submitAdminDetails(adminDetails) {
  const res = await apiClient.post(`${BASE}/admin-details`, adminDetails)
  return res.data
}

// ── Step 4: fetch the review summary ────────────────────────────
/**
 * fetchReview — combined summary of everything entered so far, plus
 * the amount due, so the review screen can render without the frontend
 * re-deriving pricing itself (the backend is the source of truth).
 *
 * REQUEST  : GET /api/registration/review/:tempId
 * RESPONSE : { success, data: { school, admin, plan, amount, ... } }
 *
 * @param {string} tempId
 * @returns {Promise<Object>}
 */
export async function fetchReview(tempId) {
  const res = await apiClient.get(`${BASE}/review/${tempId}`)
  return res.data
}

// ── Step 4b: apply an optional coupon code ──────────────────────
/**
 * applyCoupon — validates a coupon code against this registration and
 * returns the discounted price breakdown (with GST split) so the
 * review screen can show it live, before the user pays.
 *
 * REQUEST  : POST /api/registration/apply-coupon
 *   Body   : { tempId, code }
 * RESPONSE : { success, data: { subtotal, discount, gst, total, ... } }
 *
 * @param {string} tempId
 * @param {string} code
 * @returns {Promise<Object>}
 */
export async function applyCoupon(tempId, code) {
  const res = await apiClient.post(`${BASE}/apply-coupon`, { tempId, code })
  return res.data
}

// ── Step 5a: create the Razorpay order ───────────────────────────
/**
 * createOrder — asks the backend to open a Razorpay order for this
 * registration's final amount. The response carries everything the
 * frontend needs to open the REAL Razorpay Checkout popup — including
 * the key id, so we never hardcode a Razorpay key in the frontend.
 *
 * REQUEST  : POST /api/registration/create-order
 *   Body   : { tempId }
 * RESPONSE : { success, data: { razorpayOrderId, amount, currency, razorpayKeyId } }
 *
 * @param {string} tempId
 * @returns {Promise<Object>}
 */
export async function createOrder(tempId) {
  const res = await apiClient.post(`${BASE}/create-order`, { tempId })
  return res.data
}

// ── Step 5b: verify payment after Razorpay popup succeeds ───────
/**
 * verifyPayment — sends the signed fields Razorpay's `handler` callback
 * gives us back to the backend, which verifies the signature and,
 * on success, actually provisions the school + admin account.
 *
 * REQUEST  : POST /api/registration/verify-payment
 *   Body   : { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * RESPONSE : { success, data: { schoolId, adminEmail, loginUrl } }
 *
 * @param {{razorpay_order_id:string, razorpay_payment_id:string, razorpay_signature:string}} payload
 * @returns {Promise<Object>}
 */
export async function verifyPayment(payload) {
  const res = await apiClient.post(`${BASE}/verify-payment`, payload)
  return res.data
}
