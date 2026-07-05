// src/pages/announcements/AnnouncementDetailPage.jsx
// ─────────────────────────────────────────────────────────────
// Single-announcement detail page — mounted at /admin/announcements/:id,
// /hod/announcements/:id, /faculty/announcements/:id, and
// /student/announcements/:id (same "one component, several role routes"
// pattern as AnnouncementsPage.jsx itself).
//
// This is what a notification's link (e.g. "/hod/announcements/30001",
// set in unicred-backend's announcement.service.js notifyRecipients())
// actually opens — it used to 404 because only the LIST route
// (/hod/announcements, no :id) was registered, never this one.
// ─────────────────────────────────────────────────────────────

import { useParams, Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { CardLoader } from '@/components/ui/Loader'
import { ScopeBadge } from '@/components/announcements/ScopeBadge'
import { useAnnouncement } from '@/hooks/useAnnouncements'
import useAuthStore from '@/store/auth.store'
import { formatDate, roleLabel } from '@/utils/formatters'

export default function AnnouncementDetailPage() {
  // useParams() (react-router-dom) reads the ":id" segment out of the
  // current URL — e.g. on "/hod/announcements/30001" this gives { id: "30001" }.
  const { id } = useParams()
  const { data: announcement, isLoading, isError } = useAnnouncement(id)

  // Role strings ("student"/"faculty"/"hod"/"admin") are exactly the same
  // as this app's route prefixes, so this always points back to the
  // logged-in user's OWN announcements list, whichever role they are.
  const role = useAuthStore((s) => s.user?.role)
  const backPath = `/${role}/announcements`

  return (
    <div>
      <PageHeader
        title="Announcement"
        breadcrumb={<Link to={backPath} style={{ color: 'var(--text-accent)', textDecoration: 'none' }}>← Back to Announcements</Link>}
      />

      {isLoading ? (
        <CardLoader lines={5} />
      ) : isError || !announcement ? (
        <div className="flat-card" style={{ padding: '48px 20px', textAlign: 'center' }}>
          <p style={{ color: 'var(--danger)', margin: '0 0 16px' }}>
            This announcement doesn't exist, or you don't have access to it.
          </p>
          <Link to={backPath}><Button variant="secondary">Back to Announcements</Button></Link>
        </div>
      ) : (
        <div className="flat-card" style={{ padding: '28px 32px', maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', overflowWrap: 'break-word' }}>
              {announcement.title}
            </h2>
            <ScopeBadge scope={announcement.scope} departmentId={announcement.departmentId} sessionId={announcement.sessionId} />
          </div>

          {announcement.department?.name && (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{announcement.department.name}</span>
          )}

          <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.8, whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>
            {announcement.content}
          </p>

          {/* Attachment — only shown if the backend ever sends one; the
              Announcement model doesn't have a file field yet, so this
              simply stays hidden until that's added. */}
          {announcement.attachmentUrl && (
            <a
              href={announcement.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.85rem', color: 'var(--text-accent)', textDecoration: 'underline' }}
            >
              View attachment
            </a>
          )}

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              From {announcement.sender?.name} · {roleLabel(announcement.sender?.role)}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatDate(announcement.createdAt, 'long')}</span>
          </div>
        </div>
      )}
    </div>
  )
}
