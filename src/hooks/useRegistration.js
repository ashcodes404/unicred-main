// src/hooks/useRegistration.js
// ─────────────────────────────────────────────────────────────
// React Query hooks for the public school-registration wizard.
//
// Unlike most of the app's data, this flow has no long-lived cache to
// keep in sync — it's a linear sequence of steps that all feed into a
// single `tempId`. So most of these are useMutation (fire a request,
// get a result) rather than useQuery (cache + refetch). The one
// exception is the plan list, which is cacheable public data.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation } from '@tanstack/react-query'
import * as api from '@/api/registration.api'
import { parseApiError } from '@/utils/errorHandler'

// ── usePlans ──────────────────────────────────────────────────
/**
 * usePlans — fetches the list of subscription plans for Step 1.
 * Public data, safe to cache for the lifetime of the wizard.
 *
 * The backend wraps this list as { success, message, data: { plans: [...] } }
 * — the array lives at `data.plans`, not `data` itself. We also accept
 * `data` being the array directly, in case that ever changes, and always
 * fall back to [] so a shape mismatch shows an empty list instead of
 * crashing the wizard on `.find`/`.map`.
 *
 * @returns TanStack Query result { data, isLoading, isError }
 */
export function usePlans() {
  return useQuery({
    queryKey: ['registration', 'plans'],
    queryFn: async () => {
      const res = await api.fetchPlans()
      const payload = res.data
      const plans = Array.isArray(payload) ? payload : payload?.plans
      return Array.isArray(plans) ? plans : []
    },
    staleTime: 5 * 60 * 1000, // plans rarely change — 5 min is plenty
  })
}

// ── useActiveCoupons ──────────────────────────────────────────
/**
 * useActiveCoupons — publicly-visible coupons for the landing page's
 * "Offers & Coupons" section. Same defensive unwrap as usePlans (see
 * above): tries `data.coupons`, falls back to `data` itself being the
 * array, and always returns [] on a shape mismatch instead of crashing.
 *
 * The backend's GET /api/registration/coupons already only returns coupons
 * that are active, within their validFrom/validUntil window, and under
 * their maxUses limit (see coupon.service.js's listActiveCoupons()) — so
 * no further filtering is needed here, unlike an earlier version of this
 * hook that guessed at (wrong) field names for that check.
 *
 * @returns TanStack Query result { data, isLoading, isError }
 */
export function useActiveCoupons() {
  return useQuery({
    queryKey: ['registration', 'coupons'],
    queryFn: async () => {
      const res = await api.fetchActiveCoupons()
      const payload = res.data
      const coupons = Array.isArray(payload) ? payload : payload?.coupons
      return Array.isArray(coupons) ? coupons : []
    },
    staleTime: 5 * 60 * 1000, // offers don't need to be second-by-second fresh
  })
}

// ── useSubmitSchoolDetails ───────────────────────────────────────
/**
 * useSubmitSchoolDetails — Step 2 mutation. On success, the caller
 * receives { tempId } to carry into every following step.
 */
export function useSubmitSchoolDetails() {
  return useMutation({
    mutationFn: (schoolDetails) => api.submitSchoolDetails(schoolDetails),
  })
}

// ── useSubmitAdminDetails ─────────────────────────────────────────
/**
 * useSubmitAdminDetails — Step 3 mutation.
 */
export function useSubmitAdminDetails() {
  return useMutation({
    mutationFn: (adminDetails) => api.submitAdminDetails(adminDetails),
  })
}

// ── useReview ─────────────────────────────────────────────────────
/**
 * useReview — Step 4 query. Disabled until a tempId exists.
 * `enabled: !!tempId` means React Query won't fire the request at all
 * until tempId is truthy — so mounting the review step before Step 2/3
 * finish never causes a stray request.
 *
 * @param {string|null} tempId
 */
export function useReview(tempId) {
  return useQuery({
    queryKey: ['registration', 'review', tempId],
    queryFn: async () => {
      const res = await api.fetchReview(tempId)
      return res.data
    },
    enabled: !!tempId,
    retry: false, // a 404 here means "expired" — don't keep retrying, let the caller handle it
  })
}

// ── useApplyCoupon ────────────────────────────────────────────────
/**
 * useApplyCoupon — Step 4 mutation for the optional coupon code field.
 * Returns the discounted price breakdown on success.
 */
export function useApplyCoupon() {
  return useMutation({
    mutationFn: ({ tempId, code }) => api.applyCoupon(tempId, code),
  })
}

// ── useCreateOrder ────────────────────────────────────────────────
/**
 * useCreateOrder — Step 5a mutation. Returns the Razorpay order details
 * needed to open the Checkout popup.
 */
export function useCreateOrder() {
  return useMutation({
    mutationFn: (tempId) => api.createOrder(tempId),
  })
}

// ── useVerifyPayment ──────────────────────────────────────────────
/**
 * useVerifyPayment — Step 5b mutation. Called with the fields Razorpay's
 * `handler` callback returns after a successful payment.
 */
export function useVerifyPayment() {
  return useMutation({
    mutationFn: (payload) => api.verifyPayment(payload),
  })
}

// ── Shared error helper ───────────────────────────────────────────
/**
 * registrationError — turns any mutation/query error into a message,
 * and flags whether it means "your session expired, please restart"
 * (a 404 on the tempId, since it's a 30-minute server-side record).
 *
 * @param {unknown} err
 * @returns {{ message: string, expired: boolean }}
 */
export function registrationError(err) {
  const { message, status } = parseApiError(err)
  return { message, expired: status === 404 }
}
