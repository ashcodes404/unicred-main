// src/hooks/useSubscription.js
// ─────────────────────────────────────────────────────────────
// React Query hooks for the admin's subscription status, renewal
// history, and the renew-payment flow. Mirrors the useDepartments.js
// pattern: query key factory + queries + mutations that invalidate
// on success and toast the result.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/subscription.api'
import useUiStore from '@/store/ui.store'
import { parseApiError } from '@/utils/errorHandler'

export const SUBSCRIPTION_KEYS = {
  status:  () => ['subscription', 'status'],
  history: () => ['subscription', 'history'],
}

// ── useSubscriptionStatus ─────────────────────────────────────────
/**
 * useSubscriptionStatus — current plan, status, expiry, days left.
 *
 * Field names confirmed directly against the backend
 * (subscription.service.js's getStatus()) — GET /api/admin/subscription's
 * `data` is exactly:
 *   { plan (string), planDurationMonths, subscriptionStartDate,
 *     subscriptionExpiryDate, subscriptionStatus, paymentStatus,
 *     isExpired, daysLeft, queuedPlan }
 * No more guessing needed for this endpoint.
 *
 * @returns TanStack Query result — { status, planName, startDate, expiryDate, daysLeft, isExpired, queuedPlan }
 */
export function useSubscriptionStatus() {
  return useQuery({
    queryKey: SUBSCRIPTION_KEYS.status(),
    queryFn: async () => {
      const res = await api.fetchSubscription()
      const data = res.data ?? {}

      return {
        status: data.subscriptionStatus ?? null,
        planName: data.plan ?? null,
        startDate: data.subscriptionStartDate ?? null,
        expiryDate: data.subscriptionExpiryDate ?? null,
        daysLeft: data.daysLeft ?? null,
        isExpired: data.isExpired ?? false,
        queuedPlan: data.queuedPlan ?? null, // { plan, planDurationMonths, startsAt } or null
      }
    },
  })
}

// ── useSubscriptionHistory ─────────────────────────────────────────
/**
 * useSubscriptionHistory — past renewals, newest first (as the backend returns them).
 *
 * Confirmed against the backend (subscription.service.js's getHistory()):
 * GET /api/admin/subscription/history's `data` is
 *   { renewals: [{ paymentId, amount, currency, plan (string), renewedAt,
 *       resultingExpiryDate, razorpayOrderId, razorpayPaymentId }], pagination }
 * — note `plan` here is a plain string, not an object with `.name`.
 *
 * @returns TanStack Query result
 */
export function useSubscriptionHistory() {
  return useQuery({
    queryKey: SUBSCRIPTION_KEYS.history(),
    queryFn: async () => {
      const res = await api.fetchSubscriptionHistory()
      const renewals = res.data?.renewals
      return Array.isArray(renewals) ? renewals : []
    },
  })
}

// ── useCreateRenewOrder ────────────────────────────────────────────
/**
 * useCreateRenewOrder — opens a Razorpay order for renewing into a plan.
 * No cache to invalidate here — nothing changes until verification succeeds.
 */
export function useCreateRenewOrder() {
  const { toastError } = useUiStore()
  return useMutation({
    mutationFn: (planId) => api.createRenewOrder(planId),
    onError: (err) => toastError(parseApiError(err).message),
  })
}

// ── useVerifyRenewal ───────────────────────────────────────────────
/**
 * useVerifyRenewal — confirms the Razorpay payment server-side and,
 * on success, refreshes both the subscription status and its history
 * so the UI reflects the new expiry date immediately.
 */
export function useVerifyRenewal() {
  const queryClient = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()

  return useMutation({
    mutationFn: (payload) => api.verifyRenewal(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.status() })
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.history() })
      toastSuccess('Subscription renewed successfully.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}
