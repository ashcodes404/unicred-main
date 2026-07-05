// src/pages/registration/steps/Step2SchoolDetails.jsx
// ─────────────────────────────────────────────────────────────
// Registration wizard — Step 2: school details form.
// Validates every field client-side (so mistakes are caught instantly)
// then POSTs to /api/registration/school-details along with the plan
// chosen in Step 1. The backend hands back a tempId that every later
// step must carry.
//
// IMPORTANT: the backend requires the request body to use EXACTLY
// these keys — name, email, phone, domain, code, address, city, state,
// country, pincode, selectedPlan. The form's local state uses the same
// names as the keys directly (rather than friendlier names like
// "schoolName") so there's no separate mapping step that could drift
// out of sync with the backend.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useSubmitSchoolDetails } from '@/hooks/useRegistration'
import { parseApiError } from '@/utils/errorHandler'
import { nonEmpty, validateEmail, validatePhone, validatePincode } from '@/utils/validators'

/**
 * isValidDomain — light sanity check for a school domain like
 * "alwar.ac.in" (letters/digits/hyphens, at least one dot, no protocol
 * or path). Not exported elsewhere — this is the only form that needs it.
 * @param {string} value
 * @returns {boolean}
 */
function isValidDomain(value) {
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test((value ?? '').trim())
}

/**
 * validate — checks every field and returns an errors object
 * (empty object = form is valid). Mirrors the pattern used by
 * validateRegisterForm in utils/validators.js.
 * @param {Object} form
 * @returns {Object} errors
 */
function validate(form) {
  const errors = {}
  if (!nonEmpty(form.name)) errors.name = 'School name is required.'

  const emailErr = validateEmail(form.email)
  if (emailErr) errors.email = emailErr

  const phoneErr = validatePhone(form.phone)
  if (phoneErr) errors.phone = phoneErr

  if (!nonEmpty(form.domain)) errors.domain = 'School domain is required.'
  else if (!isValidDomain(form.domain)) errors.domain = 'Enter a valid domain, e.g. alwar.ac.in'

  if (!nonEmpty(form.code)) errors.code = 'School code is required.'

  if (!nonEmpty(form.address)) errors.address = 'Address is required.'
  if (!nonEmpty(form.city)) errors.city = 'City is required.'
  if (!nonEmpty(form.state)) errors.state = 'State is required.'
  if (!nonEmpty(form.country)) errors.country = 'Country is required.'

  const pinErr = validatePincode(form.pincode)
  if (pinErr) errors.pincode = pinErr

  return errors
}

/**
 * Step2SchoolDetails
 *
 * @param {Object} props
 * @param {Object} props.plan            - Plan chosen in Step 1 (shown as a recap banner)
 * @param {Object} [props.initialValues] - Previously entered values, if the user came "Back" here
 * @param {(tempId: string, formValues: Object) => void} props.onNext
 * @param {() => void} props.onBack
 */
export function Step2SchoolDetails({ plan, initialValues, onNext, onBack }) {
  // Single object holding every field — field names match the backend's
  // required request-body keys exactly, so `{ ...form, selectedPlan }`
  // can be sent straight through with no renaming step to drift out of sync.
  const [form, setForm] = useState(initialValues || {
    name: '', email: '', phone: '', domain: '', code: '',
    address: '', city: '', state: '', country: '', pincode: '',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')

  const { mutate: submitSchoolDetails, isPending } = useSubmitSchoolDetails()

  // Generic change handler — reused for every text field via the `name` attr.
  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((errs) => ({ ...errs, [name]: undefined })) // clear that field's error as they retype
  }

  function handleSubmit(e) {
    e.preventDefault()
    const fieldErrors = validate(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    setApiError('')

    // The backend looks the plan up via findPlanByName(name), so
    // selectedPlan must be the plan's NAME string (e.g. "1 Year"), not
    // its numeric id — sending the id causes a Prisma type error since
    // the lookup expects a String argument. The id is still used as-is
    // for other calls (e.g. subscription renewal's planId).
    const payload = { ...form, selectedPlan: plan.name }

    console.assert(typeof payload.selectedPlan === 'string', '[registration] selectedPlan must be a string (plan name), got:', payload.selectedPlan)

    submitSchoolDetails(
      payload,
      {
        onSuccess: (res) => onNext(res.data.tempId, form),
        onError: (err) => setApiError(parseApiError(err).message),
      }
    )
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        School details
      </h2>
      <p style={{ margin: '0 0 20px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        Tell us about your school. This information appears on your invoices.
      </p>

      {/* Selected plan recap */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
        background: 'var(--accent-light)', border: '1px solid var(--accent-border)',
        borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 24,
      }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Selected plan</span>
        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-accent)' }}>
          {plan.name} — ₹{Number(plan.price).toLocaleString('en-IN')}
        </span>
      </div>

      {apiError && (
        <div style={{ background: 'var(--danger-light)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 20 }}>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--danger)' }}>{apiError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 16 }}>
          <Input label="School name" name="name" required value={form.name} onChange={handleChange} error={errors.name} placeholder="e.g. Springfield High School" />
          <Input label="School email" name="email" type="email" required value={form.email} onChange={handleChange} error={errors.email} placeholder="office@school.edu" />
          <Input label="School phone" name="phone" required value={form.phone} onChange={handleChange} error={errors.phone} placeholder="10-digit mobile number" />
          <Input label="School domain" name="domain" required value={form.domain} onChange={handleChange} error={errors.domain} placeholder="e.g. alwar.ac.in" />
          <Input label="School code" name="code" required value={form.code} onChange={handleChange} error={errors.code} placeholder="e.g. ALR001" />
          <Input label="PIN code" name="pincode" required value={form.pincode} onChange={handleChange} error={errors.pincode} placeholder="e.g. 411001" />
        </div>

        <div style={{ marginBottom: 16 }}>
          <Input label="Address" name="address" required value={form.address} onChange={handleChange} error={errors.address} placeholder="Street address" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
          <Input label="City" name="city" required value={form.city} onChange={handleChange} error={errors.city} />
          <Input label="State" name="state" required value={form.state} onChange={handleChange} error={errors.state} />
          <Input label="Country" name="country" required value={form.country} onChange={handleChange} error={errors.country} placeholder="e.g. India" />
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

export default Step2SchoolDetails
