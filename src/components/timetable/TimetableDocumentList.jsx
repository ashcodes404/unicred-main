// src/components/timetable/TimetableDocumentList.jsx
// ─────────────────────────────────────────────────────────────
// Renders a list of timetable documents (or an empty state). Shared by the
// HOD, faculty, and student timetable pages. Pass `renderActions(doc)` to add
// per-document HOD controls (Replace / Delete); omit it for read-only views.
// ─────────────────────────────────────────────────────────────

import { TimetableDocumentView } from '@/components/timetable/TimetableDocumentView'
import { FlatCard } from '@/components/ui/GlassCard'

export function TimetableDocumentList({
  documents = [],
  emptyMessage = "No timetable has been uploaded yet.",
  renderActions,
}) {
  if (!documents.length) {
    return (
      <FlatCard style={{ textAlign: 'center', padding: '48px 20px' }}>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>{emptyMessage}</p>
      </FlatCard>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {documents.map((doc) => (
        <TimetableDocumentView
          key={doc.id}
          document={doc}
          actions={renderActions ? renderActions(doc) : null}
        />
      ))}
    </div>
  )
}

export default TimetableDocumentList
