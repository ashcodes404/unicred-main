// src/api/syllabus.api.js
// ─────────────────────────────────────────────────────────────
// Syllabus HTTP calls. HOD manages per-subject syllabus files; faculty and
// students of the same department can view them. Components go through the
// hooks in src/hooks/useSyllabus.js.
// ─────────────────────────────────────────────────────────────

import apiClient from '@/api/client'

/**
 * fetchSyllabus — the caller's own department's syllabus files (each tagged
 * with its subject). GET /api/syllabus
 * Returns: Promise<{ data: Array<{ id, subjectId, fileUrl, title, updatedAt,
 *   subject: { id, name, courseCode } }> }>
 */
export async function fetchSyllabus() {
  const res = await apiClient.get('/api/syllabus')
  return res.data
}

/** createSyllabusFile — HOD: add a file to a subject. POST /api/syllabus */
export async function createSyllabusFile(payload) {
  const res = await apiClient.post('/api/syllabus', payload)
  return res.data
}

/** updateSyllabusFile — HOD: replace/rename. PATCH /api/syllabus/:id */
export async function updateSyllabusFile(id, payload) {
  const res = await apiClient.patch(`/api/syllabus/${id}`, payload)
  return res.data
}

/** deleteSyllabusFile — HOD: delete. DELETE /api/syllabus/:id */
export async function deleteSyllabusFile(id) {
  const res = await apiClient.delete(`/api/syllabus/${id}`)
  return res.data
}
