// src/pages/landing/NotFoundPage.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// A friendly, styled 404 page for any URL that doesn't match a real
// route. This is intentionally kept OUTSIDE PublicLayout (no shared
// marketing navbar/footer around it) — a 404 can be reached from ANY
// route, including deep inside a logged-in dashboard, and showing the
// public marketing navbar to an already-authenticated admin/HOD/faculty/
// student would look out of place. Instead this page stands on its own,
// centred, with a single link that sends the visitor somewhere useful.
//
// "Somewhere useful" is role-aware:
//   - Logged in visitor  -> back to their own role's dashboard
//   - Logged out visitor -> back to the public landing page
// This exact logic previously lived inline inside router.jsx; it's
// pulled out into its own file here to match the "small focused files"
// convention every other page in this project follows.
// ─────────────────────────────────────────────────────────────

// NOTE: this page deliberately does NOT import framer-motion or
// lucide-react. NotFoundPage is imported EAGERLY (not lazy) in router.jsx
// so it's always available instantly, even if the chunk for whatever
// route the visitor actually meant to hit fails to load — pulling in
// framer-motion/lucide-react here would add their whole weight to the
// app's main bundle (downloaded on every single page visit) just for one
// small entrance animation on an error page. A plain CSS animation
// (defined in src/index.css's .animate-fade-in utility, already used
// everywhere else in this app) gives the same subtle effect for free.
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/constants'
import useAuthStore from '@/store/auth.store'

export default function NotFoundPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const getDashboard = useAuthStore((s) => s.getDashboard)
  const destination = isAuthenticated ? getDashboard() : ROUTES.LANDING

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#e7ebf3] px-6 text-center">
      <div className="animate-fade-in flex flex-col items-center gap-4">
        <h1 className="font-display text-7xl font-extrabold text-indigo-300">404</h1>
        <p className="text-slate-500">This page doesn't exist, or may have moved.</p>
        <Link
          to={destination}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_16px_rgba(99,102,241,0.28)]"
        >
          {isAuthenticated ? 'Go to dashboard' : 'Go home'}
        </Link>
      </div>
    </div>
  )
}
