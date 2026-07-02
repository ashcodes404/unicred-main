// src/pages/hod/syllabus/SyllabusPage.jsx
// ─────────────────────────────────────────────────────────────
// HOD: manage the department's syllabus, organized by course/subject.
// For each subject the HOD can upload one or more files (PDF/image), view
// them, replace a file, or delete it. All scoped to the HOD's department by
// the backend.
//
// Reuses the shared FileUpload component:
//   - per existing file → view + "Replace file" (PATCH) + "Remove" (DELETE)
//   - per subject        → an empty uploader that adds a new file (POST)
// ─────────────────────────────────────────────────────────────

import { PageHeader } from '@/components/ui/PageHeader'
import { FlatCard } from '@/components/ui/GlassCard'
import { CardLoader } from '@/components/ui/Loader'
import FileUpload from '@/components/ui/FileUpload'
import { useSubjects } from '@/hooks/useSubjects'
import {
  useSyllabus,
  useCreateSyllabusFile,
  useUpdateSyllabusFile,
  useDeleteSyllabusFile,
} from '@/hooks/useSyllabus'

export default function SyllabusPage() {
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjects()
  const { data: files = [], isLoading: filesLoading } = useSyllabus()

  const createMutation = useCreateSyllabusFile()
  const updateMutation = useUpdateSyllabusFile()
  const deleteMutation = useDeleteSyllabusFile()

  // Group uploaded files by their subject id for quick lookup per card.
  const filesBySubject = files.reduce((acc, f) => {
    (acc[f.subjectId] ||= []).push(f)
    return acc
  }, {})

  const loading = subjectsLoading || filesLoading

  return (
    <div>
      <PageHeader
        title="Syllabus"
        subtitle="Upload and manage your department's syllabus, by course"
      />

      {loading ? (
        <CardLoader lines={5} />
      ) : subjects.length === 0 ? (
        <FlatCard style={{ textAlign: 'center', padding: '64px 20px' }}>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No subjects in your department yet. Add subjects first, then upload their syllabus here.
          </p>
        </FlatCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 820 }}>
          {subjects.map((subject) => {
            const subjectFiles = filesBySubject[subject.id] ?? []
            return (
              <FlatCard key={subject.id} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>{subject.name}</p>
                  {subject.courseCode && (
                    <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{subject.courseCode}</p>
                  )}
                </div>

                {/* Existing files — view / replace / remove */}
                {subjectFiles.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {subjectFiles.map((file, i) => (
                      <FileUpload
                        key={file.id}
                        label={file.title || `Syllabus file ${i + 1}`}
                        value={file.fileUrl}
                        onChange={(url) => {
                          if (url) {
                            updateMutation.mutate({ id: file.id, fileUrl: url })
                          } else if (window.confirm('Delete this syllabus file?')) {
                            deleteMutation.mutate(file.id)
                          }
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Add a new file to this subject */}
                <FileUpload
                  label={subjectFiles.length ? 'Add another file' : 'Add a syllabus file'}
                  value=""
                  onChange={(url) => { if (url) createMutation.mutate({ subjectId: subject.id, fileUrl: url }) }}
                />
              </FlatCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
