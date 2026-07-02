// src/api/timetable.api.js
// ─────────────────────────────────────────────────────────────
// Timetable HTTP calls. The timetable is a single PDF/image uploaded by
// the HOD per department; faculty and students of that department view it.
//
// Rule: components must never call apiClient/axios directly — they go
// through the hooks in src/hooks/useTimetable.js, which call these.
// ─────────────────────────────────────────────────────────────

import apiClient from '@/api/client'

/**
 * fetchTimetableDocument — the caller's own department's uploaded timetable.
 * Works for HOD, faculty, and students; the backend scopes it to their dept.
 * Returns: Promise<{ data: { id, departmentId, fileUrl, updatedAt } | null }>
 */
export async function fetchTimetableDocument() {
  const res = await apiClient.get('/api/timetables/document')
  return res.data
}

/**
 * uploadTimetableDocument — HOD saves the uploaded file's URL as their
 * department's current timetable. The file itself is uploaded to Cloudinary
 * first via POST /api/uploads; here we only persist the returned URL.
 * @param {string} fileUrl
 */
export async function uploadTimetableDocument(fileUrl) {
  const res = await apiClient.put('/api/timetables/document', { fileUrl })
  return res.data
}
