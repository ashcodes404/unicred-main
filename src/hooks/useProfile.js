// src/hooks/useProfile.js
// ─────────────────────────────────────────────────────────────
// React-query hooks for the logged-in user's own profile (GET/PUT
// /api/users/me). Used by the shared Profile page. Keeps cache keys,
// toast handling, and the auth-store name sync in one place.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/users.api'
import useUiStore from '@/store/ui.store'
import useAuthStore from '@/store/auth.store'
import { parseApiError } from '@/utils/errorHandler'

const KEYS = { myProfile: () => ['my-profile'] }

/**
 * useProfile — fetch the current user's profile.
 * Returns: react-query result — { data: {...user}, isLoading, error, ... }
 */
export function useProfile() {
  return useQuery({
    queryKey: KEYS.myProfile(),
    queryFn: async () => {
      const res = await api.fetchMyProfile() // { success, message, data }
      return res?.data ?? null
    },
  })
}

/**
 * useUpdateProfile — save changes to the current user's profile.
 * Params: none (call mutate(payload)).
 */
export function useUpdateProfile() {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  const updateUser = useAuthStore((s) => s.updateUser)

  return useMutation({
    mutationFn: (payload) => api.updateMyProfile(payload),
    onSuccess: (res) => {
      const updated = res?.data ?? null
      // Refresh the cached profile and keep the sidebar name/avatar in sync.
      if (updated) {
        qc.setQueryData(KEYS.myProfile(), updated)
        updateUser({ name: updated.name })
      } else {
        qc.invalidateQueries({ queryKey: KEYS.myProfile() })
      }
      toastSuccess('Profile updated.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}
