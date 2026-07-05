// src/hooks/useUsers.js
// ─────────────────────────────────────────────────────────────
// Admin-only React-query hooks for browsing every user in the school
// (GET /api/users) and viewing one user's profile (GET /api/users/:id).
// ─────────────────────────────────────────────────────────────

import { useQuery } from '@tanstack/react-query'
import * as api from '@/api/users.api'

const KEYS = {
  users: (role, page) => ['users', role || 'all', page],
  user:  (id) => ['user', id],
}

/**
 * useUsers — paginated list of users, optionally filtered by role
 * ('student'|'faculty'|'hod'|'admin').
 * Returns: react-query result — { data: { rows, pagination }, isLoading, error }
 */
export function useUsers(role, page = 1, limit = 20) {
  return useQuery({
    queryKey: KEYS.users(role, page),
    queryFn: async () => {
      const res = await api.fetchUsers(role, { page, limit })
      const payload = res?.data
      const rows = Array.isArray(payload) ? payload : (payload?.users ?? payload?.rows)
      const pagination = payload?.pagination ?? { page, totalPages: 1 }
      return { rows: Array.isArray(rows) ? rows : [], pagination }
    },
    placeholderData: (prev) => prev,
  })
}

/**
 * useUser — one user's full profile by id.
 * Returns: react-query result — { data: user | null, isLoading, error }
 */
export function useUser(id) {
  return useQuery({
    queryKey: KEYS.user(id),
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await api.fetchUserById(id)
      return res?.data ?? null
    },
  })
}
