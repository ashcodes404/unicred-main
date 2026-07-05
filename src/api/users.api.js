// src/api/users.api.js
// ─────────────────────────────────────────────────────────────
// Current-user ("me") profile calls. Works for every role — the backend
// resolves the user from the JWT, so there's no id to pass.
//
// Components go through the hooks in src/hooks/useProfile.js, which call
// these functions; never call apiClient directly from a component.
// ─────────────────────────────────────────────────────────────

import apiClient from '@/api/client'

/**
 * fetchMyProfile — the logged-in user's own profile.
 * GET /api/users/me
 * Returns: Promise<{ data: { id, name, email, role, bio, phoneNumber,
 *   profilePhotoUrl, linkedinUrl, githubUrl, portfolioUrl, emailVerified,
 *   isActive, lastLoginAt, createdAt, updatedAt } }>
 */
export async function fetchMyProfile() {
  const res = await apiClient.get('/api/users/me')
  return res.data
}

/**
 * updateMyProfile — update the editable identity fields.
 * PUT /api/users/me
 * Only these fields are accepted by the backend (others are ignored):
 *   name, bio, phoneNumber, profilePhotoUrl, linkedinUrl, githubUrl, portfolioUrl
 * @param {object} payload
 */
export async function updateMyProfile(payload) {
  const res = await apiClient.put('/api/users/me', payload)
  return res.data
}

/**
 * fetchUsers — admin: paginated list of users in the school, optionally
 * filtered by role.
 * GET /api/users?role=student|faculty|hod|admin&page=&limit=
 * @param {string} [role]
 * @param {{page?:number, limit?:number}} [pageParams]
 * Returns: Promise<{ data: { users: Array<user>, pagination } }>
 */
export async function fetchUsers(role, { page, limit } = {}) {
  const res = await apiClient.get('/api/users', { params: { ...(role ? { role } : {}), page, limit } })
  return res.data
}

/**
 * fetchUserById — admin: one user's full profile by id.
 * GET /api/users/:id
 * @param {number} id
 * Returns: Promise<{ data: user }>
 */
export async function fetchUserById(id) {
  const res = await apiClient.get(`/api/users/${id}`)
  return res.data
}
