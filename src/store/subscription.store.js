// src/store/subscription.store.js
// ─────────────────────────────────────────────────────────────
// Tiny global flag: has the backend told us this school's subscription
// has expired? Set by the Axios response interceptor (src/api/client.js)
// the moment ANY admin request comes back 403 "subscription expired",
// and read by AppShell to swap the whole authenticated layout for a
// full-page "renew to restore access" screen — so the lockout applies
// no matter which admin page the user happens to be on.
// ─────────────────────────────────────────────────────────────

import { create } from 'zustand'

const useSubscriptionStore = create((set) => ({
  isExpired: false,

  /** setExpired — flips the flag on (called by the 403 interceptor). */
  setExpired: () => set({ isExpired: true }),

  /** clearExpired — resets the flag (called after a successful renewal). */
  clearExpired: () => set({ isExpired: false }),
}))

export default useSubscriptionStore
