// src/pages/announcements/AnnouncementsPage.jsx
// ─────────────────────────────────────────────────────────────
// Shared Announcements page — mounted at /admin/announcements,
// /hod/announcements, /faculty/announcements, and /student/announcements
// (same "one component, several role routes" pattern as SyllabusViewPage.jsx).
//
// Who sees what is entirely decided by the BACKEND:
//   - Admin/HOD/Faculty see announcements they SENT + RECEIVED.
//   - Students see RECEIVED only.
// The only thing THIS component decides locally is whether to show the
// "New Announcement" button/form — students can never create one, so it's
// hidden for that role only.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { CardLoader } from '@/components/ui/Loader'
import { Pager } from '@/components/ui/Pager'
import { useAnnouncements, useAnnouncement, useCreateAnnouncement } from '@/hooks/useAnnouncements'
import useAuthStore from '@/store/auth.store'
import { ROLES } from '@/config/constants'
import { formatDate, roleLabel } from '@/utils/formatters'
import { ScopeBadge } from '@/components/announcements/ScopeBadge'

// Which "Announce to" choices each sender role gets, and which one is
// selected by default (always the BROADEST option for that role). Values
// match exactly what the backend's announcement.service.js accepts for that
// role (ADMIN_AUDIENCE_TYPES / HOD_AUDIENCE_TYPES) — if either list ever
// changes on the backend, this is the one place to update on the frontend.
const AUDIENCE_OPTIONS_BY_ROLE = {
  [ROLES.ADMIN]: [
    { value: 'school', label: 'Entire School' },
    { value: 'hods', label: 'All HODs' },
    { value: 'faculty', label: 'All Faculty' },
    { value: 'students', label: 'All Students' },
  ],
  [ROLES.HOD]: [
    { value: 'department', label: 'Entire Department' },
    { value: 'faculty', label: 'Faculty (my dept)' },
    { value: 'students', label: 'Students (my dept)' },
  ],
}

// Mirrors announcement.service.js's MAX_TITLE_LENGTH/MAX_CONTENT_LENGTH on
// the backend — kept in sync here so the user sees the limit (and a live
// counter) before submitting, instead of typing a huge post and only
// finding out it's too long from a 400 after hitting "Post".
const MAX_TITLE_LENGTH = 200
const MAX_CONTENT_LENGTH = 5000

// today, as "YYYY-MM-DD" — used as the date input's `min` so the browser's
// own date picker won't even offer a past date, matching the backend's
// "expiresAt must be in the future" rule.
function todayDateString() {
  return new Date().toISOString().slice(0, 10)
}

// ── Create modal ──────────────────────────────────────────────────
function CreateAnnouncementModal({ isOpen, onClose }) {
  const role = useAuthStore((s) => s.user?.role)

  // Faculty has exactly one possible audience (their current students) —
  // no dropdown needed, just a fixed read-only label. Admin/HOD get a real
  // dropdown, defaulted to the FIRST (broadest) option for their role.
  const audienceOptions = AUDIENCE_OPTIONS_BY_ROLE[role] ?? null
  const defaultAudience = audienceOptions?.[0]?.value ?? 'students'

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [audienceType, setAudienceType] = useState(defaultAudience)
  const [expiresAt, setExpiresAt] = useState('')
  const [errors, setErrors] = useState({})

  const { mutate: createAnnouncement, isPending } = useCreateAnnouncement()

  function handleClose() {
    setTitle(''); setContent(''); setAudienceType(defaultAudience); setExpiresAt(''); setErrors({})
    onClose()
  }

  function handleSubmit(e) {
    e.preventDefault()
    const fieldErrors = {}
    if (!title.trim()) fieldErrors.title = 'Title is required.'
    else if (title.trim().length > MAX_TITLE_LENGTH) fieldErrors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`

    if (!content.trim()) fieldErrors.content = 'Content is required.'
    else if (content.trim().length > MAX_CONTENT_LENGTH) fieldErrors.content = `Content must be ${MAX_CONTENT_LENGTH} characters or fewer.`

    // Required for every role, even faculty (whose value is fixed rather
    // than user-chosen) — an empty audienceType should never reach the API.
    if (!audienceType) fieldErrors.audienceType = 'Choose who this announcement is for.'

    // Matches the backend's "expiresAt must be in the future" rule — caught
    // here too so a past date never even leaves the browser.
    if (expiresAt && expiresAt < todayDateString()) fieldErrors.expiresAt = 'Expiry date must be in the future.'

    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    createAnnouncement(
      { title: title.trim(), content: content.trim(), audienceType, expiresAt: expiresAt || undefined },
      { onSuccess: handleClose }
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Announcement" maxWidth={520}>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input
            label="Title" required value={title} error={errors.title}
            onChange={(e) => { setTitle(e.target.value); setErrors((er) => ({ ...er, title: undefined })) }}
            placeholder="e.g. Semester break notice"
            maxLength={MAX_TITLE_LENGTH}
            hint={!errors.title ? `${title.length}/${MAX_TITLE_LENGTH}` : undefined}
            autoFocus
          />

          {/* No shared Textarea component yet — "input-base" is the same
              global CSS class Input.jsx's <input> uses, so this matches
              every other field's look (border, focus ring, etc.) for free. */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Content <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              className="input-base"
              rows={5}
              value={content}
              onChange={(e) => { setContent(e.target.value); setErrors((er) => ({ ...er, content: undefined })) }}
              placeholder="Write the announcement..."
              maxLength={MAX_CONTENT_LENGTH}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
            {errors.content ? (
              <p style={{ fontSize: '0.75rem', color: 'var(--danger)', margin: 0 }}>{errors.content}</p>
            ) : (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{content.length}/{MAX_CONTENT_LENGTH}</p>
            )}
          </div>

          {/* Announce to — dropdown for admin/hod, fixed label for faculty */}
          {audienceOptions ? (
            <Select
              label="Announce to"
              required
              value={audienceType}
              error={errors.audienceType}
              options={audienceOptions}
              onChange={(e) => { setAudienceType(e.target.value); setErrors((er) => ({ ...er, audienceType: undefined })) }}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Announce to</label>
              <div style={{
                padding: '0.625rem 0.875rem', borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                fontSize: '0.875rem', color: 'var(--text-primary)',
              }}>
                Students I currently teach
              </div>
            </div>
          )}

          <Input
            label="Expires on (optional)" type="date" value={expiresAt} error={errors.expiresAt}
            onChange={(e) => { setExpiresAt(e.target.value); setErrors((er) => ({ ...er, expiresAt: undefined })) }}
            min={todayDateString()}
            hint={!errors.expiresAt ? "Leave blank if this announcement doesn't expire." : undefined}
          />
        </div>

        <Modal.Footer>
          <Button variant="ghost" type="button" onClick={handleClose} disabled={isPending}>Cancel</Button>
          <Button type="submit" variant="primary" loading={isPending} loadingText="Posting…">Post announcement</Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}

// ── Detail modal ──────────────────────────────────────────────────
function AnnouncementDetailModal({ id, onClose }) {
  const { data: announcement, isLoading } = useAnnouncement(id)

  return (
    <Modal isOpen={!!id} onClose={onClose} title={isLoading ? 'Loading…' : announcement?.title} maxWidth={560}>
      {isLoading ? (
        <CardLoader lines={4} />
      ) : announcement ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <ScopeBadge scope={announcement.scope} departmentId={announcement.departmentId} sessionId={announcement.sessionId} />
            {announcement.department?.name && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{announcement.department.name}</span>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.7, whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>
            {announcement.content}
          </p>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              From {announcement.sender?.name} · {roleLabel(announcement.sender?.role)}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{formatDate(announcement.createdAt, 'long')}</span>
          </div>
        </div>
      ) : (
        <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>Announcement not found.</p>
      )}
    </Modal>
  )
}

// ── Main page ─────────────────────────────────────────────────────
export default function AnnouncementsPage() {
  const role = useAuthStore((s) => s.user?.role)
  const canCreate = role !== ROLES.STUDENT

  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [viewingId, setViewingId] = useState(null)

  const { data, isLoading } = useAnnouncements({ page })
  const rows = data?.rows ?? []
  const totalPages = data?.pagination?.totalPages ?? 1

  return (
    <div>
      <PageHeader
        title="Announcements"
        subtitle={canCreate ? 'Post updates to your audience, and see what others have sent you' : 'Announcements sent to you'}
        action={canCreate && <Button variant="primary" onClick={() => setCreateOpen(true)}>+ New Announcement</Button>}
      />

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2, 3].map((i) => <CardLoader key={i} lines={2} />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="flat-card" style={{ padding: '64px 20px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No announcements yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rows.map((a) => (
            <button
              key={a.id}
              onClick={() => setViewingId(a.id)}
              className="card-hover"
              style={{
                textAlign: 'left', width: '100%', cursor: 'pointer',
                background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)', padding: '18px 20px',
                display: 'flex', flexDirection: 'column', gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                {/* overflowWrap guards against one long unbroken word/URL in a
                    near-max-length title forcing the card to scroll horizontally. */}
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', overflowWrap: 'break-word' }}>{a.title}</p>
                <ScopeBadge scope={a.scope} departmentId={a.departmentId} sessionId={a.sessionId} />
              </div>
              <p style={{
                margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {a.content}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>{a.sender?.name} · {roleLabel(a.sender?.role)}</span>
                <span>{formatDate(a.createdAt)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {!isLoading && rows.length > 0 && (
        <Pager page={page} totalPages={totalPages} onPrev={() => setPage((p) => p - 1)} onNext={() => setPage((p) => p + 1)} />
      )}

      {canCreate && <CreateAnnouncementModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />}
      {viewingId && <AnnouncementDetailModal id={viewingId} onClose={() => setViewingId(null)} />}
    </div>
  )
}
