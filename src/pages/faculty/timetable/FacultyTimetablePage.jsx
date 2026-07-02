// src/pages/faculty/timetable/FacultyTimetablePage.jsx
// ─────────────────────────────────────────────────────────────
// Component: FacultyTimetablePage (default export) — route /faculty/timetable
//
// Shows the timetable PDF/image uploaded by the HOD for THIS faculty's
// department (department-scoped by the backend). Read-only.
// ─────────────────────────────────────────────────────────────

import { PageHeader } from '@/components/ui/PageHeader'
import { CardLoader } from '@/components/ui/Loader'
import { TimetableDocumentView } from '@/components/timetable/TimetableDocumentView'
import { useTimetableDocument } from '@/hooks/useTimetable'

export default function FacultyTimetablePage() {
  const { data: doc, isLoading } = useTimetableDocument()

  return (
    <div>
      <PageHeader title="Department Timetable" subtitle="The timetable published by your HOD" />
      {isLoading ? (
        <CardLoader lines={5} />
      ) : (
        <TimetableDocumentView document={doc} />
      )}
    </div>
  )
}
