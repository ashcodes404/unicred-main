// src/hooks/useAssignments.js
import { useQuery } from '@tanstack/react-query'
import * as api from '@/api/assignments.api'

// pickArray — return an array from any response shape so a valid list is never
// read as empty (envelope { data: [...] }, raw [...], or nested).
function pickArray(res) {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.data)) return res.data
  if (Array.isArray(res?.data?.data)) return res.data.data
  const firstArray = (o) => (o && typeof o === 'object' ? Object.values(o).find(Array.isArray) : undefined)
  return firstArray(res) || firstArray(res?.data) || []
}

const KEYS = {
  myAssignments: () => ['my-assignments'],
}

export function useMyAssignments() {
  return useQuery({
    queryKey: KEYS.myAssignments(),
    queryFn: async () => {
      const res = await api.fetchMyAssignments()
      return pickArray(res)
    },
  })
}
