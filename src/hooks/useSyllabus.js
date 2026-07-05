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

/**
 * useSyllabusMutation — shared wrapper used by create/update/delete below,
 * so the toast + error handling isn't repeated three times.
 *
 * `patchCache`, if given, updates the cached syllabus list DIRECTLY using
 * the mutation's own response — so the screen updates instantly, with no
 * need to wait for a second network request. If it's not given, we fall
 * back to the old behaviour (invalidateQueries — asks React Query to
 * refetch the list from the server in the background).
 *
 * BUG FIX: uploading a file used to only call invalidateQueries(). That
 * schedules a refetch, but doesn't touch the screen until that refetch
 * finishes — so if it was ever slow (or briefly failed), the card kept
 * showing "Upload file" even though the upload itself had already
 * succeeded. Patching the cache directly removes that gap entirely.
 *
 * @param {Function} mutationFn        - the api.* call to run
 * @param {string}   successMsg        - toast text on success
 * @param {Function} [patchCache]      - (list, response, variables) => newList
 */
function useSyllabusMutation(mutationFn, successMsg, patchCache) {
  const qc = useQueryClient()
  const { toastSuccess, toastError } = useUiStore()
  return useMutation({
    mutationFn,
    onSuccess: (response, variables) => {
      if (patchCache) {
        // setQueryData = React Query's function for writing straight into
        // the cache ourselves, instead of asking the server for it again.
        // Every component reading this query (like SyllabusPage) re-renders
        // automatically, the same way it would after a normal refetch.
        qc.setQueryData(KEYS.syllabus(), (prev) => patchCache(prev ?? [], response, variables))
      } else {
        qc.invalidateQueries({ queryKey: KEYS.syllabus() })
      }
      toastSuccess(successMsg)
    },
    onError: (err) => toastError(parseApiError(err).message),
  })
}

/**
 * useCreateSyllabusFile — call mutate({ subjectId, fileUrl, title? }).
 * On success, appends the newly uploaded file to the cached list so the
 * subject's card flips from "Upload file" to "Replace/View/Remove" right away.
 */
export function useCreateSyllabusFile() {
  return useSyllabusMutation(
    (payload) => api.createSyllabusFile(payload),
    'Syllabus uploaded.',
    (list, response) => {
      const newFile = response?.data // the row the backend just created
      // Only add it if we got a real row back (it has an id). Otherwise
      // leave the list as-is — the toast already confirmed success, and
      // the next normal refetch will pick it up.
      // [...list, newFile] = spread syntax: builds a NEW array containing
      // every item already in `list`, plus `newFile` at the end.
      return newFile?.id ? [...list, newFile] : list
    }
  )
}

/**
 * useUpdateSyllabusFile — call mutate({ id, ...fields }).
 * On success, replaces just the one matching row in the cached list —
 * used for both "replace file" and any future rename/edit actions.
 */
export function useUpdateSyllabusFile() {
  return useSyllabusMutation(
    ({ id, ...payload }) => api.updateSyllabusFile(id, payload),
    'Syllabus updated.',
    (list, response, variables) => {
      const updated = response?.data
      // .map() = built-in JS array function that returns a NEW array by
      // transforming each item. Here, every row is kept as-is EXCEPT the
      // one whose id matches what we just updated.
      return list.map((f) => (f.id === variables.id ? { ...f, ...(updated ?? variables) } : f))
    }
  )
}

/**
 * useDeleteSyllabusFile — call mutate(id).
 * On success, removes just the deleted row from the cached list.
 */
export function useDeleteSyllabusFile() {
  return useSyllabusMutation(
    (id) => api.deleteSyllabusFile(id),
    'Syllabus deleted.',
    (list, _response, id) =>
      // .filter() = built-in JS array function that returns a NEW array
      // keeping only the items that pass the test — here, everything
      // EXCEPT the row whose id was just deleted.
      list.filter((f) => f.id !== id)
  )
}
