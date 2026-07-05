// src/pages/hod/timetable/TimetablePage.jsx
// ─────────────────────────────────────────────────────────────
// Component: TimetablePage (default export) — route /hod/timetable
//
// The HOD uploads PDF/image timetables for their department, split into two
// audiences:
//   - Faculty  → visible to all faculty of the department
//   - Students → visible to all students of the department
// Multiple documents can be uploaded per audience, each with an optional title.
// The HOD can replace the file of, or delete, any existing document.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { CardLoader } from '@/components/ui/Loader'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import FileUpload from '@/components/ui/FileUpload'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { TimetableDocumentView } from '@/components/timetable/TimetableDocumentView'
import { FlatCard } from '@/components/ui/GlassCard'
import {
  useTimetableDocuments,
  useAddTimetableDocument,
  useUpdateTimetableDocument,
  useDeleteTimetableDocument,
} from '@/hooks/useTimetable'

// One audience block: an "add" panel + the list of existing documents.
function AudienceSection({ audience, heading, subheading, emptyMessage }) {
  const { data: docs = [], isLoading } = useTimetableDocuments(audience)
  const addMutation = useAddTimetableDocument()
  const updateMutation = useUpdateTimetableDocument()
  const deleteMutation = useDeleteTimetableDocument()

  const [title, setTitle] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  // FileUpload sends the file to Cloudinary and hands back the hosted URL.
  function handleAdd(url) {
    if (!url) return
    addMutation.mutate(
      { fileUrl: url, audience, title: title.trim() || undefined },
      { onSuccess: () => setTitle('') },
    )
  }

  function handleReplace(id, url) {
    if (!url) return
    updateMutation.mutate({ id, patch: { fileUrl: url } })
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-display)' }}>
          {heading}
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>{subheading}</p>
      </div>

      {/* Add a new document */}
      <FlatCard style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 20 }}>
        <Input
          label="Title (optional)"
          placeholder="e.g. Semester 5 · Section A"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={addMutation.isPending}
          maxLength={191}
        />
        <FileUpload
          label="Add timetable (PDF or image)"
          buttonLabel="Add timetable"
          onChange={handleAdd}
          disabled={addMutation.isPending}
        />
      </FlatCard>

      {/* Existing documents — newest first, in a height-capped scroll area.
          Each card includes a full inline PDF/image preview, so a long list
          used to make the whole PAGE grow without limit: the HOD had to
          scroll all the way down past everything else just to see or
          delete an older timetable. Capping the height and scrolling only
          this list keeps the "Add timetable" panel above always in view,
          and putting the most recently updated document first means a
          freshly uploaded timetable is visible immediately, with no
          scrolling needed at all. */}
      {isLoading ? (
        <CardLoader lines={4} />
      ) : docs.length === 0 ? (
        <FlatCard style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{emptyMessage}</p>
        </FlatCard>
      ) : (
        <div
          style={{
            maxHeight: 640,       // roughly one full document card tall
            overflowY: 'auto',    // scrolls internally once content exceeds maxHeight
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            paddingRight: 4,      // keeps the scrollbar from overlapping card content
          }}
        >
          {/*
            [...docs] copies the array (so we never mutate the original data
            from the server), then .sort() orders that copy newest-first by
            comparing each document's updatedAt (falling back to createdAt)
            as a date. Sorting is redone automatically whenever `docs` changes
            — e.g. right after a new upload — so the newest item always ends
            up on top.
          */}
          {[...docs]
            .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
            .map((doc) => (
              <TimetableDocumentView
                key={doc.id}
                document={doc}
                actions={
                  <>
                    <FileUpload
                      style={{ width: 'auto' }}
                      buttonLabel="Replace file"
                      onChange={(url) => handleReplace(doc.id, url)}
                      disabled={updateMutation.isPending}
                    />
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(doc)}>
                      Delete
                    </Button>
                  </>
                }
              />
            ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete timetable?"
        message={`Are you sure you want to delete "${deleteTarget?.title || 'this timetable'}"? This cannot be undone.`}
        confirmText="Yes, delete"
        confirmVariant="danger"
        loading={deleteMutation.isPending}
        onConfirm={() =>
          deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })
        }
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  )
}

export default function TimetablePage() {
  return (
    <div>
      <PageHeader
        title="Department Timetable"
        subtitle="Upload timetables for your department — separately for faculty and students"
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, maxWidth: 820 }}>
        <AudienceSection
          audience="faculty"
          heading="For Faculty"
          subheading="Visible to all faculty of your department"
          emptyMessage="No faculty timetable uploaded yet."
        />
        <AudienceSection
          audience="student"
          heading="For Students"
          subheading="Visible to all students of your department"
          emptyMessage="No student timetable uploaded yet."
        />
      </div>
    </div>
  )
}
