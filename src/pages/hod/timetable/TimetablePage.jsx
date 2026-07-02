// src/pages/hod/timetable/TimetablePage.jsx
// ─────────────────────────────────────────────────────────────
// Component: TimetablePage (default export) — route /hod/timetable
//
// The HOD simply uploads a PDF/image of their department's timetable.
// There is no in-app slot builder: pick a file → it's uploaded to
// Cloudinary → its URL is saved as the department's current timetable.
// Faculty and students of the same department then see this file.
//
// Uploading a new file replaces the previous one (one per department).
// ─────────────────────────────────────────────────────────────

import { PageHeader } from '@/components/ui/PageHeader'
import { CardLoader } from '@/components/ui/Loader'
import FileUpload from '@/components/ui/FileUpload'
import { TimetableDocumentView } from '@/components/timetable/TimetableDocumentView'
import { useTimetableDocument, useUploadTimetableDocument } from '@/hooks/useTimetable'

export default function TimetablePage() {
  const { data: doc, isLoading } = useTimetableDocument()
  const uploadMutation = useUploadTimetableDocument()

  // FileUpload sends the file to Cloudinary (via POST /api/uploads) and hands
  // back the hosted URL. We then persist that URL as the department timetable.
  function handleUploaded(url) {
    if (url) uploadMutation.mutate(url)
  }

  return (
    <div>
      <PageHeader
        title="Department Timetable"
        subtitle="Upload your department's timetable — faculty and students will see it"
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 820 }}>
        <div style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)', padding: 20,
        }}>
          <FileUpload
            label={doc?.fileUrl ? 'Replace timetable (PDF or image)' : 'Upload timetable (PDF or image)'}
            value={doc?.fileUrl}
            onChange={handleUploaded}
            disabled={uploadMutation.isPending}
          />
        </div>

        {isLoading ? (
          <CardLoader lines={5} />
        ) : (
          <TimetableDocumentView
            document={doc}
            emptyMessage="No timetable uploaded yet. Choose a file above to publish one."
          />
        )}
      </div>
    </div>
  )
}
