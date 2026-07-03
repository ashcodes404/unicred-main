// src/api/timetable.api.js
// ─────────────────────────────────────────────────────────────
// Timetable HTTP calls. The HOD uploads PDF/image timetable documents for
// their department, each targeting an audience:
//   - "faculty" → visible to all faculty of the department
//   - "student" → visible to all students of the department
// Multiple documents per audience are allowed; the HOD can edit or delete each.
//
// Rule: components must never call apiClient/axios directly — they go
// through the hooks in src/hooks/useTimetable.js, which call these.
// ─────────────────────────────────────────────────────────────

import apiClient from '@/api/client'

/**
 * fetchTimetableDocuments — the caller's own department's timetable documents.
 * Faculty/students always get their own audience; HOD may pass an audience to
 * filter ("faculty" | "student") or omit it to get both.
 * Returns: Promise<{ data: Array<{ id, audience, title, fileUrl, updatedAt }> }>
 * @param {string} [audience]
 */
export async function fetchTimetableDocuments(audience) {
  const res = await apiClient.get('/api/timetables/documents', {
    params: audience ? { audience } : {},
  })
  return res.data
}

/**
 * addTimetableDocument — HOD adds a new timetable document for their department.
 * The file itself is uploaded to Cloudinary first via POST /api/uploads; here we
 * only persist the returned URL along with the audience and optional title.
 * @param {{ fileUrl: string, audience: 'faculty'|'student', title?: string }} body
 */
export async function addTimetableDocument(body) {
  const res = await apiClient.post('/api/timetables/documents', body)
  return res.data
}

/**
 * updateTimetableDocument — HOD edits a document: replace file and/or retitle.
 * @param {number} id
 * @param {{ fileUrl?: string, title?: string }} patch
 */
export async function updateTimetableDocument(id, patch) {
  const res = await apiClient.patch(`/api/timetables/documents/${id}`, patch)
  return res.data
}

/**
 * deleteTimetableDocument — HOD deletes one of their department's documents.
 * @param {number} id
 */
export async function deleteTimetableDocument(id) {
  const res = await apiClient.delete(`/api/timetables/documents/${id}`)
  return res.data
}
