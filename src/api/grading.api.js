// src/api/grading.api.js
// Grading system CRUD — Admin only.
// One grading system is active at a time.
// Changing it never affects already-published results.

import apiClient from '@/api/client'

const BASE = '/api/grading-systems'

/**
 * GET /api/grading-systems
 * Returns all systems for the school (custom + global default).
 * RESPONSE: { data: [{ id, name, isDefault, isActive, rules: [...] }] }
 */
export async function fetchGradingSystems() {
  const res = await apiClient.get(BASE)
  return res.data
}

/**
 * POST /api/grading-systems
 * Creates a new grading system and immediately makes it active.
 * BODY: { name: string, rules: [{ grade, gradePoint, minMarksPercent, maxMarksPercent }] }
 * RESPONSE: 201 { data: { id, name, isActive, rules } }
 */
export async function createGradingSystem(payload) {
  const res = await apiClient.post(BASE, payload)
  return res.data
}

/**
 * PATCH /api/grading-systems/:id
 * Update name and/or rules. Does NOT touch published results.
 * BODY: { name?: string, rules?: [...] }
 */
export async function updateGradingSystem(id, payload) {
  const res = await apiClient.patch(`${BASE}/${id}`, payload)
  return res.data
}

/**
 * PATCH /api/grading-systems/:id/activate
 * Switch the active system. No body needed.
 * Previous active system is deactivated automatically.
 */
export async function activateGradingSystem(id) {
  const res = await apiClient.patch(`${BASE}/${id}/activate`)
  return res.data
}

/**
 * GET /api/grading-systems/method
 * The school's current grading method: "absolute" (fixed marks bands,
 * the long-standing default) or "relative" (grading on a curve).
 * RESPONSE: { data: { gradingMethod: 'absolute' | 'relative' } }
 */
export async function fetchGradingMethod() {
  const res = await apiClient.get(`${BASE}/method`)
  return res.data
}

/**
 * PATCH /api/grading-systems/method
 * Switches the school's grading method. Only affects marks submitted
 * from now on — never touches already-computed results.
 *
 * `acknowledged: true` is REQUIRED — the backend rejects this call
 * without it (it's the server-side half of the warning checkbox the
 * confirmation modal requires before this can even be called).
 *
 * BODY: { gradingMethod: 'absolute' | 'relative', acknowledged: true }
 */
export async function updateGradingMethod(payload) {
  const res = await apiClient.patch(`${BASE}/method`, payload)
  return res.data
}