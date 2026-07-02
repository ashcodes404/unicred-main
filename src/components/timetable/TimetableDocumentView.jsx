// src/components/timetable/TimetableDocumentView.jsx
// ─────────────────────────────────────────────────────────────
// Renders a department's uploaded timetable file (PDF or image).
// Used by the faculty and student timetable pages. Shows an inline
// preview plus an "Open in new tab" button; falls back to an empty
// state when the HOD hasn't uploaded one yet.
// ─────────────────────────────────────────────────────────────

import { Button } from '@/components/ui/Button'
import { FlatCard } from '@/components/ui/GlassCard'

function isImageUrl(url = '') {
  return /\.(png|jpe?g|webp|gif|bmp|svg)(\?|$)/i.test(url)
}

export function TimetableDocumentView({
  document: doc,
  emptyMessage = "Your department's timetable hasn't been uploaded yet.",
}) {
  if (!doc?.fileUrl) {
    return (
      <FlatCard style={{ textAlign: 'center', padding: '64px 20px' }}>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>{emptyMessage}</p>
      </FlatCard>
    )
  }

  const { fileUrl } = doc
  const image = isImageUrl(fileUrl)

  return (
    <FlatCard style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        {doc.updatedAt && (
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Last updated {new Date(doc.updatedAt).toLocaleDateString()}
          </span>
        )}
        <a href={fileUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
          <Button size="sm" variant="secondary">Open in new tab</Button>
        </a>
      </div>

      {/* Inline preview: <img> for images, <iframe> for PDFs. */}
      {image ? (
        <img
          src={fileUrl}
          alt="Department timetable"
          style={{ width: '100%', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}
        />
      ) : (
        <iframe
          src={fileUrl}
          title="Department timetable"
          style={{ width: '100%', height: 640, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: '#fff' }}
        />
      )}
    </FlatCard>
  )
}

export default TimetableDocumentView
