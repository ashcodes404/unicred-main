// src/hooks/useInvoices.js
// ─────────────────────────────────────────────────────────────
// React Query hooks for the admin's paginated invoice list and the
// per-invoice PDF download.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation } from '@tanstack/react-query'
import * as api from '@/api/subscription.api'
import useUiStore from '@/store/ui.store'
import { parseApiError } from '@/utils/errorHandler'

export const INVOICE_KEYS = {
  list: (page) => ['invoices', page],
}

// ── useInvoices ────────────────────────────────────────────────────
/**
 * useInvoices — paginated invoice list.
 * `placeholderData` keeps the previous page's rows on screen while the
 * next page loads, instead of flashing a blank table on every click.
 *
 * Same envelope risk as the registration plan list (see usePlans in
 * useRegistration.js): the backend may nest the array + pagination
 * under `data` (e.g. `data.invoices`, `data.pagination`) instead of
 * `data` being the array and `pagination` sitting on the envelope root.
 * We try both shapes and always fall back to [] so a mismatch shows an
 * empty table instead of crashing on `.map`.
 *
 * @param {number} page - 1-indexed page number
 * @param {number} [limit=10]
 * @returns TanStack Query result — `data` is { rows, pagination }
 */
export function useInvoices(page, limit = 10) {
  return useQuery({
    queryKey: INVOICE_KEYS.list(page),
    queryFn: async () => {
      const res = await api.fetchInvoices({ page, limit })
      const payload = res.data
      const rows = Array.isArray(payload) ? payload : (payload?.invoices ?? payload?.rows)
      const pagination = payload?.pagination ?? res.pagination ?? { page, totalPages: 1 }
      return { rows: Array.isArray(rows) ? rows : [], pagination }
    },
    placeholderData: (prev) => prev,
  })
}

// ── useDownloadInvoice ─────────────────────────────────────────────
/**
 * useDownloadInvoice — fetches the invoice PDF as a blob and triggers
 * an in-browser download, without navigating away from the SPA.
 *
 * Usage:
 *   const { mutate: download, isPending } = useDownloadInvoice()
 *   download({ id: invoice.id, invoiceNumber: invoice.invoiceNumber })
 */
export function useDownloadInvoice() {
  const { toastError } = useUiStore()

  return useMutation({
    mutationFn: async ({ id, invoiceNumber }) => {
      const blob = await api.downloadInvoicePdf(id)

      // Turn the blob into a temporary object URL, click a throwaway <a>
      // pointed at it (with `download` set so the browser saves rather
      // than navigates), then revoke the URL to free memory.
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${invoiceNumber || id}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    },
    onError: (err) => toastError(parseApiError(err).message || 'Could not download the invoice.'),
  })
}
