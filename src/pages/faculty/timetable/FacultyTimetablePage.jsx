// src/pages/faculty/timetable/FacultyTimetablePage.jsx
// ─────────────────────────────────────────────────────────────
// Component: FacultyTimetablePage (default export) — route /faculty/timetable
//
// Shows the timetable PDFs/images the HOD uploaded for the FACULTY audience of
// this faculty's department (department + audience scoped by the backend).
// Read-only; multiple documents may be listed.
// ─────────────────────────────────────────────────────────────

import { PageHeader } from '@/components/ui/PageHeader'
import { CardLoader } from '@/components/ui/Loader'
import { TimetableDocumentList } from '@/components/timetable/TimetableDocumentList'
import { useTimetableDocuments } from '@/hooks/useTimetable'

export default function FacultyTimetablePage() {
  // Backend locks faculty to the 'faculty' audience regardless of the argument.
  const { data: docs = [], isLoading } = useTimetableDocuments('faculty')

  return (
    <div>
      <PageHeader title="Department Timetable" subtitle="Timetables published by your HOD for faculty" />
      {isLoading ? (
        <CardLoader lines={5} />
      ) : (
        <TimetableDocumentList
          documents={docs}
          emptyMessage="Your HOD hasn't published a faculty timetable yet."
        />
      )}
    </div>
  )
}
