// src/hooks/useSyllabus.js
// ─────────────────────────────────────────────────────────────
// React-query hooks for syllabus files. Read is shared by HOD/faculty/
// student; the mutations are HOD-only. Keeps cache keys + toasts in one place.
// ─────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/syllabus.api'
import useUiStore from '@/store/ui.store'
import { parseApiError } from '@/utils/errorHandler'

const KEYS = { syllabus: () => ['syllabus'] }

/** useSyllabus — the caller's department's syllabus files. */
export function useSyllabus() {
  return useQuery({
    queryKey: KEYS.syllabus(),
    queryFn: async () => {
      const res = await api.fetchSyllabus()
      return Array.isArray(res?.data) ? res.data : []
    },
  })
}

function useSyllabusMutation(mutationFn, successMsg) {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.syllabus() })
      toastSuccess(successMsg)
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}

/** useCreateSyllabusFile — call mutate({ subjectId, fileUrl, title? }). */
export function useCreateSyllabusFile() {
  return useSyllabusMutation((payload) => api.createSyllabusFile(payload), 'Syllabus uploaded.')
}

/** useUpdateSyllabusFile — call mutate({ id, ...fields }). */
export function useUpdateSyllabusFile() {
  return useSyllabusMutation(({ id, ...payload }) => api.updateSyllabusFile(id, payload), 'Syllabus updated.')
}

/** useDeleteSyllabusFile — call mutate(id). */
export function useDeleteSyllabusFile() {
  return useSyllabusMutation((id) => api.deleteSyllabusFile(id), 'Syllabus deleted.')
}
