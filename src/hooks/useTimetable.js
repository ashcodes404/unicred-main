// src/hooks/useTimetable.js
// ─────────────────────────────────────────────────────────────
// React-query hooks for the timetable feature. The HOD uploads PDF/image
// timetable documents for their department, each targeting an audience
// ("faculty" or "student"). Faculty see faculty documents, students see
// student documents. Multiple documents per audience are supported, and the
// HOD can edit or delete each one.
//
// Components use these hooks instead of calling src/api/timetable.api.js
// directly, so cache keys and toast handling stay in one place.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/timetable.api'
import useUiStore from '@/store/ui.store'
import { parseApiError } from '@/utils/errorHandler'

const KEYS = {
  // audience may be undefined ('all'), 'faculty', or 'student'
  timetableDocuments: (audience) => ['timetable-documents', audience ?? 'all'],
}

/**
 * useTimetableDocuments — the caller's own department's timetable documents.
 * Pass 'faculty' or 'student' to filter (HOD); faculty/students are locked to
 * their own audience by the backend regardless of the argument.
 * Returns: react-query result — { data: Array<document> }
 * @param {'faculty'|'student'} [audience]
 */
export function useTimetableDocuments(audience) {
  return useQuery({
    queryKey: KEYS.timetableDocuments(audience),
    queryFn: async () => {
      const res = await api.fetchTimetableDocuments(audience) // { success, data }
      return res?.data ?? []
    },
  })
}

/** Invalidate every timetable-documents query (all audiences). */
function invalidateAll(qc) {
  qc.invalidateQueries({ queryKey: ['timetable-documents'] })
}

/**
 * useAddTimetableDocument — HOD adds a new document.
 * Call mutate({ fileUrl, audience, title? }).
 */
export function useAddTimetableDocument() {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  return useMutation({
    mutationFn: (body) => api.addTimetableDocument(body),
    onSuccess: () => {
      invalidateAll(qc)
      toastSuccess('Timetable document added.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}

/**
 * useUpdateTimetableDocument — HOD edits a document (replace file / retitle).
 * Call mutate({ id, patch: { fileUrl?, title? } }).
 */
export function useUpdateTimetableDocument() {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  return useMutation({
    mutationFn: ({ id, patch }) => api.updateTimetableDocument(id, patch),
    onSuccess: () => {
      invalidateAll(qc)
      toastSuccess('Timetable document updated.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}

/**
 * useDeleteTimetableDocument — HOD deletes a document. Call mutate(id).
 */
export function useDeleteTimetableDocument() {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  return useMutation({
    mutationFn: (id) => api.deleteTimetableDocument(id),
    onSuccess: () => {
      invalidateAll(qc)
      toastSuccess('Timetable document deleted.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}
