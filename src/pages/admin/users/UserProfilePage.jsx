// src/pages/admin/users/UserProfilePage.jsx
// ─────────────────────────────────────────────────────────────
// Admin: read-only view of one user's full profile.
// Data: GET /api/users/:id  (useUser)
// ─────────────────────────────────────────────────────────────

import { useParams, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { FlatCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { CardLoader } from '@/components/ui/Loader'
import { ProfileView } from '@/components/profile/ProfileView'
import { useUser } from '@/hooks/useUsers'

export default function UserProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: user, isLoading, error } = useUser(Number(id))

  return (
    <div>
      <PageHeader
        breadcrumb="Users"
        title={user?.name || 'User profile'}
        subtitle="Read-only view"
        action={<Button variant="ghost" onClick={() => navigate('/admin/users')}>← Back to users</Button>}
      />

      {isLoading ? (
        <CardLoader lines={6} />
      ) : error || !user ? (
        <FlatCard style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p style={{ color: 'var(--danger)', margin: 0 }}>Couldn't load this user's profile.</p>
        </FlatCard>
      ) : (
        <ProfileView user={user} />
      )}
    </div>
  )
}
