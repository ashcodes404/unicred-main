// src/hooks/useTimetable.js
// ─────────────────────────────────────────────────────────────
// React-query hooks for the timetable feature. The timetable is a single
// PDF/image uploaded by the HOD per department; faculty and students of
// that department view it. Components use these hooks instead of calling
// src/api/timetable.api.js directly, so cache keys and toast handling
// stay in one place.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/timetable.api'
import useUiStore from '@/store/ui.store'
import { parseApiError } from '@/utils/errorHandler'

const KEYS = {
  timetableDocument: () => ['timetable-document'],
}

/**
 * useTimetableDocument — the caller's own department's uploaded timetable file.
 * Returns: react-query result — { data: { fileUrl, updatedAt, ... } | null }
 * Shared by the HOD, faculty, and student timetable pages.
 */
export function useTimetableDocument() {
  return useQuery({
    queryKey: KEYS.timetableDocument(),
    queryFn: async () => {
      const res = await api.fetchTimetableDocument() // { success, message, data }
      return res?.data ?? null
    },
  })
}

/**
 * useUploadTimetableDocument — HOD saves the uploaded file's URL as their
 * department's timetable. Params: none (call mutate(fileUrl)).
 */
export function useUploadTimetableDocument() {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  return useMutation({
    mutationFn: (fileUrl) => api.uploadTimetableDocument(fileUrl),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.timetableDocument() })
      toastSuccess('Timetable uploaded.')
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}
