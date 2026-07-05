// src/api/assignments.api.js
// Faculty assignment endpoints.

import apiClient from '@/api/client'

/**
 * GET /api/faculty-assignments/my
 * Returns all subjects assigned to the logged-in faculty member.
 * RESPONSE: { data: [{ id, sessionId, subjectId, semesterNumber, batchYear,
 *                      subject: { id, name, courseCode, credits, subjectType, totalMarks, passingMarks },
 *                      session: { id, name, status, academicYear } }] }
 */
export async function fetchMyAssignments() {
  const res = await apiClient.get('/api/faculty-assignments/my')
  return res.data
}