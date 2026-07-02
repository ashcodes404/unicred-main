// src/pages/student/timetable/StudentTimetablePage.jsx
// ─────────────────────────────────────────────────────────────
// Component: StudentTimetablePage (default export) — route /student/timetable
//
// Shows the timetable PDF/image uploaded by the HOD for THIS student's
// department (department-scoped by the backend). Read-only.
// ─────────────────────────────────────────────────────────────

import { PageHeader } from '@/components/ui/PageHeader'
import { CardLoader } from '@/components/ui/Loader'
import { TimetableDocumentView } from '@/components/timetable/TimetableDocumentView'
import { useTimetableDocument } from '@/hooks/useTimetable'

export default function StudentTimetablePage() {
  const { data: doc, isLoading } = useTimetableDocument()

  return (
    <div>
      <PageHeader title="Timetable" subtitle="Your department's class timetable" />
      {isLoading ? (
        <CardLoader lines={5} />
      ) : (
        <TimetableDocumentView document={doc} />
      )}
    </div>
  )
}
