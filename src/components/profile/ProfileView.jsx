// src/components/profile/ProfileView.jsx
// ─────────────────────────────────────────────────────────────
// Read-only presentation of a user's profile. Shared by the user's own
// "My Profile" page and the admin "view any user" page — both receive the
// same SAFE_USER_FIELDS shape from the backend.
// ─────────────────────────────────────────────────────────────

import { FlatCard } from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { getInitials, formatDate } from '@/utils/formatters'

const labelStyle = { fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.03em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '0 0 4px' }
const valueStyle = { fontSize: '0.9rem', color: 'var(--text-primary)', margin: 0, wordBreak: 'break-word' }
const linkStyle = { fontSize: '0.9rem', color: 'var(--text-accent)', textDecoration: 'none', wordBreak: 'break-all' }

export function Avatar({ user, size = 72 }) {
  if (user?.profilePhotoUrl) {
    return (
      <img
        src={user.profilePhotoUrl}
        alt={user.name}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--accent-border)', flexShrink: 0 }}
      />
    )
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: 'var(--accent-light)', border: '1px solid var(--accent-border)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--text-accent)', fontWeight: 700, fontSize: size / 2.8,
    }}>
      {getInitials(user?.name || '?')}
    </div>
  )
}

function Field({ label, value, href }) {
  return (
    <div>
      <p style={labelStyle}>{label}</p>
      {href && value ? (
        <a href={href} target="_blank" rel="noreferrer" style={linkStyle}>{value}</a>
      ) : (
        <p style={valueStyle}>{value || <span style={{ color: 'var(--text-muted)' }}>—</span>}</p>
      )}
    </div>
  )
}

const gridCard = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }

export function ProfileView({ user }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 760 }}>
      {/* Identity header */}
      <FlatCard style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <Avatar user={user} />
        <div style={{ minWidth: 0 }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{user.name}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <Badge type="role" value={user.role} />
            <Badge type="status" value={user.emailVerified ? 'verified' : 'unverified'} />
            {user.isActive === false && <Badge type="status" value="inactive" />}
          </div>
        </div>
      </FlatCard>

      {/* Contact + bio */}
      <FlatCard style={gridCard}>
        <Field label="Email" value={user.email} />
        <Field label="Phone" value={user.phoneNumber} />
        <div style={{ gridColumn: '1 / -1' }}>
          <Field label="Bio" value={user.bio} />
        </div>
      </FlatCard>

      {/* Links */}
      <FlatCard style={gridCard}>
        <Field label="LinkedIn" value={user.linkedinUrl} href={user.linkedinUrl} />
        <Field label="GitHub" value={user.githubUrl} href={user.githubUrl} />
        <Field label="Portfolio" value={user.portfolioUrl} href={user.portfolioUrl} />
      </FlatCard>

      {/* Meta */}
      <FlatCard style={gridCard}>
        <Field label="Member since" value={user.createdAt ? formatDate(user.createdAt) : null} />
        <Field label="Last login" value={user.lastLoginAt ? formatDate(user.lastLoginAt) : null} />
      </FlatCard>
    </div>
  )
}

export default ProfileView
