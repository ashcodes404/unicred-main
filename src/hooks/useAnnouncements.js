// src/hooks/useAnnouncements.js
// ─────────────────────────────────────────────────────────────
// React Query hooks for the Announcements feature. Mirrors the
// useSyllabus.js / useDepartments.js pattern: query key factory, a list +
// detail query, and a create mutation that invalidates the list and toasts
// the result.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/announcements.api'
import useUiStore from '@/store/ui.store'
import { parseApiError } from '@/utils/errorHandler'

const KEYS = {
  list: (params) => ['announcements', 'list', params],
  detail: (id) => ['announcements', 'detail', id],
}

// ── useAnnouncements ──────────────────────────────────────────────
/**
 * useAnnouncements — the caller's own visible announcements (sent +
 * received for admin/hod/faculty, received-only for students — the backend
 * decides this per role, not the frontend).
 *
 * @param {{page?:number, limit?:number}} [params]
 * @returns TanStack Query result — `data` is { rows, pagination }
 */
export function useAnnouncements(params = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: async () => {
      const res = await api.getAnnouncements(params)
      // Defensive unwrap (same reasoning as usePlans in useRegistration.js):
      // read the array from data.announcements, but tolerate `data` itself
      // already being the array, and never crash on a shape mismatch.
      const payload = res.data
      const rows = Array.isArray(payload) ? payload : payload?.announcements
      return {
        rows: Array.isArray(rows) ? rows : [],
        pagination: payload?.pagination ?? { page: params.page ?? 1, totalPages: 1 },
      }
    },
    placeholderData: (prev) => prev, // keep old rows on screen while the next page loads
  })
}

// ── useAnnouncement ───────────────────────────────────────────────
/**
 * useAnnouncement — one announcement's full detail.
 * `enabled` guards against calling the API before an id is known (e.g.
 * before a route param has loaded).
 *
 * @param {number|string|null} id
 */
export function useAnnouncement(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: async () => {
      const res = await api.getAnnouncementById(id)
      return res.data
    },
    enabled: Boolean(id),
  })
}

// ── useCreateAnnouncement ─────────────────────────────────────────
/**
 * useCreateAnnouncement — admin/hod/faculty post a new announcement.
 * On success, invalidates the list so the new one shows up immediately
 * without a manual refresh.
 */
export function useCreateAnnouncement() {
  const queryClient = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()

  return useMutation({
    mutationFn: (payload) => api.createAnnouncement(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements', 'list'] })
      toastSuccess('Announcement posted.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}
