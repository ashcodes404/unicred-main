// src/layouts/PublicLayout.jsx
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// The shared wrapper for every PUBLIC page: Landing, Terms & Conditions,
// Contact Us. It renders the navbar above the page content and the
// footer below it, so every public page gets an identical nav/footer
// without each page having to import and render them itself.
//
// This follows the exact same pattern as this project's other layouts
// (see src/layouts/AppShell.jsx and AuthLayout.jsx): a component that
// takes the page content as `children` and wraps it, rather than using
// react-router's nested-route <Outlet/> pattern. router.jsx applies this
// wrapper to each public route (see the `publicPage()` helper there).
//
// Usage:
//   <PublicLayout>
//     <Landing />
//   </PublicLayout>
// ─────────────────────────────────────────────────────────────

import { PublicNavbar } from '@/components/layout/PublicNavbar'
import { PublicFooter } from '@/components/layout/PublicFooter'

/**
 * PublicLayout
 * @param {Object} props
 * @param {React.ReactNode} props.children - The page content to render between the navbar and footer.
 */
export function PublicLayout({ children }) {
  return (
    // min-h-screen = Tailwind class meaning "at least the full height of
    // the viewport" — so even a short page (like a simple 404) still has
    // the footer pinned near the bottom instead of floating mid-page.
    // flex flex-col makes this a vertical flex container so `<main>`
    // below can grow to fill any leftover space (see flex-1 on it).
    <div className="flex min-h-screen flex-col bg-[#e7ebf3]">
      <PublicNavbar />

      {/*
        flex-1 = "grow to fill all remaining vertical space" — this is
        what pushes PublicFooter down to the bottom of the viewport on
        short pages, instead of the footer sitting right under a small
        amount of content with empty space below it.
      */}
      <main className="flex-1">{children}</main>

      <PublicFooter />
    </div>
  )
}

export default PublicLayout
