// src/pages/student/timetable/StudentTimetablePage.jsx
// ─────────────────────────────────────────────────────────────
// Component: StudentTimetablePage (default export) — route /student/timetable
//
// Shows the timetable PDFs/images the HOD uploaded for the STUDENT audience of
// this student's department (department + audience scoped by the backend).
// Read-only; multiple documents may be listed.
// ─────────────────────────────────────────────────────────────

import { PageHeader } from '@/components/ui/PageHeader'
import { CardLoader } from '@/components/ui/Loader'
import { TimetableDocumentList } from '@/components/timetable/TimetableDocumentList'
import { useTimetableDocuments } from '@/hooks/useTimetable'

export default function StudentTimetablePage() {
  // Backend locks students to the 'student' audience regardless of the argument.
  const { data: docs = [], isLoading } = useTimetableDocuments('student')

  return (
    <div>
      <PageHeader title="Timetable" subtitle="Your department's class timetable" />
      {isLoading ? (
        <CardLoader lines={5} />
      ) : (
        <TimetableDocumentList
          documents={docs}
          emptyMessage="Your department's timetable hasn't been published yet."
        />
      )}
    </div>
  )
}
