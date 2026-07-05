// src/pages/registration/steps/Step3AdminDetails.jsx
// ─────────────────────────────────────────────────────────────
// Registration wizard — Step 3: the school Admin's own account.
// This is the person who will log in and manage the school day-to-day.
// Mirrors the password-strength UX from pages/auth/Register.jsx so the
// experience feels consistent with the rest of the app.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useSubmitAdminDetails } from '@/hooks/useRegistration'
import { parseApiError } from '@/utils/errorHandler'
import {
  nonEmpty,
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword,
  getPasswordStrength,
} from '@/utils/validators'

/**
 * PasswordStrengthBar — same 4-segment meter used on the student
 * Register page, kept local here since it's only a few lines and
 * this wizard doesn't share a layout file with that page.
 * @param {{ score: number, label: string, color: string }} props
 */
function PasswordStrengthBar({ score, label, color }) {
  if (!score) return null
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < score ? color : 'var(--border-default)', transition: 'background 0.2s' }} />
        ))}
      </div>
      <span style={{ fontSize: '0.72rem', color }}>{label}</span>
    </div>
  )
}

function validate(form) {
  const errors = {}
  if (!nonEmpty(form.name)) errors.name = 'Name is required.'

  const emailErr = validateEmail(form.email)
  if (emailErr) errors.email = emailErr

  const phoneErr = validatePhone(form.phone)
  if (phoneErr) errors.phone = phoneErr

  const passErr = validatePassword(form.password)
  if (passErr) errors.password = passErr

  const confirmErr = validateConfirmPassword(form.password, form.confirmPassword)
  if (confirmErr) errors.confirmPassword = confirmErr

  return errors
}

/**
 * Step3AdminDetails
 *
 * @param {Object} props
 * @param {string} props.tempId
 * @param {Object} [props.initialValues]
 * @param {() => void} props.onNext
 * @param {() => void} props.onBack
 */
export function Step3AdminDetails({ tempId, initialValues, onNext, onBack }) {
  const [form, setForm] = useState(initialValues || { name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')

  const { mutate: submitAdminDetails, isPending } = useSubmitAdminDetails()
  const passwordStrength = getPasswordStrength(form.password)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((errs) => ({ ...errs, [name]: undefined }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const fieldErrors = validate(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    setApiError('')
    submitAdminDetails(
      { tempId, name: form.name, email: form.email, phone: form.phone, password: form.password },
      {
        onSuccess: () => onNext(form),
        onError: (err) => setApiError(parseApiError(err).message),
      }
    )
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        Admin account
      </h2>
      <p style={{ margin: '0 0 24px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        This is the account you'll use to sign in and manage your school.
      </p>

      {apiError && (
        <div style={{ background: 'var(--danger-light)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 20 }}>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--danger)' }}>{apiError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
          <Input label="Full name" name="name" required value={form.name} onChange={handleChange} error={errors.name} placeholder="e.g. Priya Sharma" autoFocus />
          <Input label="Email" name="email" type="email" required value={form.email} onChange={handleChange} error={errors.email} placeholder="you@school.edu" />
          <Input label="Phone" name="phone" required value={form.phone} onChange={handleChange} error={errors.phone} placeholder="10-digit mobile number" />
          <div>
            <Input label="Password" name="password" type="password" required value={form.password} onChange={handleChange} error={errors.password} placeholder="Create a password" />
            <PasswordStrengthBar {...passwordStrength} />
          </div>
          <Input label="Confirm password" name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Re-enter your password" />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button type="button" variant="ghost" onClick={onBack} disabled={isPending}>← Back</Button>
          <Button type="submit" variant="primary" size="lg" loading={isPending} loadingText="Saving…">
            Continue →
          </Button>
        </div>
      </form>
    </div>
  )
}

export default Step3AdminDetails
