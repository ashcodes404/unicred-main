// src/components/timetable/TimetableDocumentView.jsx
// ─────────────────────────────────────────────────────────────
// Renders ONE uploaded timetable document (PDF or image) with an inline
// preview, its optional title, last-updated date, and an "Open in new tab"
// button. HOD pages can pass `actions` (e.g. Replace / Delete controls) shown
// in the header. Used by the HOD, faculty, and student timetable pages.
// ─────────────────────────────────────────────────────────────

import { Button } from '@/components/ui/Button'
import { FlatCard } from '@/components/ui/GlassCard'

function isImageUrl(url = '') {
  return /\.(png|jpe?g|webp|gif|bmp|svg)(\?|$)/i.test(url)
}

export function TimetableDocumentView({ document: doc, actions = null }) {
  if (!doc?.fileUrl) return null

  const { fileUrl, title, updatedAt } = doc
  const image = isImageUrl(fileUrl)

  return (
    <FlatCard style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
            {title || 'Timetable'}
          </p>
          {updatedAt && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Last updated {new Date(updatedAt).toLocaleDateString()}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <a href={fileUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
            <Button size="sm" variant="secondary">Open in new tab</Button>
          </a>
          {actions}
        </div>
      </div>

      {/* Inline preview: <img> for images, <iframe> for PDFs. */}
      {image ? (
        <img
          src={fileUrl}
          alt={title || 'Department timetable'}
          style={{ width: '100%', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}
        />
      ) : (
        <iframe
          src={fileUrl}
          title={title || 'Department timetable'}
          style={{ width: '100%', height: 640, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: '#fff' }}
        />
      )}
    </FlatCard>
  )
}

export default TimetableDocumentView
