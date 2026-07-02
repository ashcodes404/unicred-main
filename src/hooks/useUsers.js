// src/hooks/useUsers.js
// ─────────────────────────────────────────────────────────────
// Admin-only React-query hooks for browsing every user in the school
// (GET /api/users) and viewing one user's profile (GET /api/users/:id).
// ─────────────────────────────────────────────────────────────

import { useQuery } from '@tanstack/react-query'
import * as api from '@/api/users.api'

const KEYS = {
  users: (role) => ['users', role || 'all'],
  user:  (id) => ['user', id],
}

/**
 * useUsers — list users, optionally filtered by role ('student'|'faculty'|'hod'|'admin').
 * Returns: react-query result — { data: Array<user>, isLoading, error }
 */
export function useUsers(role) {
  return useQuery({
    queryKey: KEYS.users(role),
    queryFn: async () => {
      const res = await api.fetchUsers(role)
      return Array.isArray(res?.data) ? res.data : []
    },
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
