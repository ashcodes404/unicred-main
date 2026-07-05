// src/pages/admin/users/UsersPage.jsx
// ─────────────────────────────────────────────────────────────
// Admin: browse every user in the school (students, faculty, HODs) with a
// role filter. Clicking a row opens that user's full profile.
// Data: GET /api/users?role=  (useUsers)
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { FlatCard } from '@/components/ui/GlassCard'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { CardLoader } from '@/components/ui/Loader'
import { Pager } from '@/components/ui/Pager'
import Badge from '@/components/ui/Badge'
import { Avatar } from '@/components/profile/ProfileView'
import { useUsers } from '@/hooks/useUsers'

const ROLE_TABS = [
  { value: '', label: 'All' },
  { value: 'student', label: 'Students' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'hod', label: 'HODs' },
]

const th = { textAlign: 'left', padding: '10px 12px', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }
const td = { padding: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-subtle)' }

export default function UsersPage() {
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading, error } = useUsers(role, page)
  const users = data?.rows ?? []
  const totalPages = data?.pagination?.totalPages ?? 1
  const navigate = useNavigate()

  return (
    <div>
      <PageHeader title="Users" subtitle="Browse students, faculty, and HODs in your school" />

      <FilterTabs tabs={ROLE_TABS} value={role} onChange={(v) => { setRole(v); setPage(1) }} />

      {isLoading ? (
        <CardLoader lines={5} />
      ) : error ? (
        <p style={{ color: 'var(--danger)' }}>Couldn't load users.</p>
      ) : users.length === 0 ? (
        <FlatCard style={{ textAlign: 'center', padding: '64px 20px' }}>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No users match this filter.</p>
        </FlatCard>
      ) : (
        <FlatCard padding="4px 8px">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={th}>Name</th>
                <th style={th}>Email</th>
                <th style={th}>Role</th>
                <th style={th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  onClick={() => navigate(`/admin/users/${u.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ ...td, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={u} size={32} />
                      <span style={{ fontWeight: 500 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={td}>{u.email}</td>
                  <td style={td}><Badge type="role" value={u.role} /></td>
                  <td style={td}><Badge type="status" value={u.emailVerified ? 'verified' : 'unverified'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </FlatCard>
      )}

      {!isLoading && !error && users.length > 0 && (
        <Pager page={page} totalPages={totalPages} onPrev={() => setPage((p) => p - 1)} onNext={() => setPage((p) => p + 1)} />
      )}
    </div>
  )
}
