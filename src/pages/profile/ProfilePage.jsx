// src/pages/profile/ProfilePage.jsx
// ─────────────────────────────────────────────────────────────
// Shared "My Profile" page for every role. Reads the logged-in user's
// details from GET /api/users/me and lets them edit the fields the
// backend allows via PUT /api/users/me (name, phone, bio, photo, and
// social/portfolio links). Email, role, and verification are read-only.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { FlatCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { CardLoader } from '@/components/ui/Loader'
import { ProfileView } from '@/components/profile/ProfileView'
import { AvatarUpload } from '@/components/profile/AvatarUpload'
import { isUrl } from '@/utils/validators'
import { useProfile, useUpdateProfile } from '@/hooks/useProfile'

// The exact set of fields PUT /api/users/me accepts.
const EDITABLE = ['name', 'phoneNumber', 'bio', 'profilePhotoUrl', 'linkedinUrl', 'githubUrl', 'portfolioUrl']

export default function ProfilePage() {
  const { data: user, isLoading, error } = useProfile()
  const updateMutation = useUpdateProfile()
  const [editing, setEditing] = useState(false)

  if (isLoading) {
    return (
      <div>
        <PageHeader title="My Profile" subtitle="Your account details" />
        <CardLoader lines={6} />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div>
        <PageHeader title="My Profile" subtitle="Your account details" />
        <FlatCard style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p style={{ color: 'var(--danger)', margin: 0 }}>Couldn't load your profile. Try refreshing.</p>
        </FlatCard>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Your account details"
        action={!editing && <Button variant="secondary" onClick={() => setEditing(true)}>Edit profile</Button>}
      />

      {editing ? (
        <ProfileEditForm
          user={user}
          saving={updateMutation.isPending}
          onCancel={() => setEditing(false)}
          onSave={(payload) => updateMutation.mutate(payload, { onSuccess: () => setEditing(false) })}
        />
      ) : (
        <ProfileView user={user} />
      )}
    </div>
  )
}

// ── Edit form ──────────────────────────────────────────────────
function ProfileEditForm({ user, onSave, onCancel, saving }) {
  const [form, setForm] = useState(() => {
    const seed = {}
    for (const f of EDITABLE) seed[f] = user[f] ?? ''
    return seed
  })
  const [errors, setErrors] = useState({})

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required.'
    if (!isUrl(form.linkedinUrl)) next.linkedinUrl = 'Must be a valid http(s) link.'
    if (!isUrl(form.githubUrl)) next.githubUrl = 'Must be a valid http(s) link.'
    if (!isUrl(form.portfolioUrl)) next.portfolioUrl = 'Must be a valid http(s) link.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    const payload = {}
    for (const f of EDITABLE) payload[f] = form[f]
    onSave(payload)
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ maxWidth: 760 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Photo (with crop/adjust) */}
        <FlatCard>
          <p style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)', margin: '0 0 12px' }}>Profile photo</p>
          <AvatarUpload value={form.profilePhotoUrl} onChange={(url) => setField('profilePhotoUrl', url)} />
        </FlatCard>

        {/* Identity + contact */}
        <FlatCard style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Name" value={form.name} error={errors.name} maxLength={191}
            onChange={(e) => setField('name', e.target.value)} required />
          <Input label="Phone (optional)" value={form.phoneNumber} maxLength={20}
            onChange={(e) => setField('phoneNumber', e.target.value)} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="bio" style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Bio (optional) — {(form.bio || '').length}/191
            </label>
            <textarea
              id="bio"
              value={form.bio}
              onChange={(e) => setField('bio', e.target.value)}
              rows={4}
              maxLength={191}
              placeholder="A short introduction..."
              style={{
                width: '100%', resize: 'vertical', fontFamily: 'inherit',
                background: 'var(--bg-input)', border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                fontSize: '0.875rem', padding: '0.625rem 0.875rem', outline: 'none',
              }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-light)' }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border-default)'; e.target.style.boxShadow = 'none' }}
            />
          </div>
        </FlatCard>

        {/* Links */}
        <FlatCard style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="LinkedIn URL (optional)" value={form.linkedinUrl} error={errors.linkedinUrl}
            onChange={(e) => setField('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/..." />
          <Input label="GitHub URL (optional)" value={form.githubUrl} error={errors.githubUrl}
            onChange={(e) => setField('githubUrl', e.target.value)} placeholder="https://github.com/..." />
          <Input label="Portfolio URL (optional)" value={form.portfolioUrl} error={errors.portfolioUrl}
            onChange={(e) => setField('portfolioUrl', e.target.value)} placeholder="https://..." />
        </FlatCard>

        <div style={{ display: 'flex', gap: 10 }}>
          <Button type="submit" variant="primary" loading={saving} loadingText="Saving...">Save changes</Button>
          <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        </div>
      </div>
    </form>
  )
}
