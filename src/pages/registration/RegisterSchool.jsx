// src/pages/registration/RegisterSchool.jsx
// ─────────────────────────────────────────────────────────────
// Public school-registration wizard — the entry point new schools use
// to sign up for Unicred. This page owns the wizard's state machine
// (which step we're on, and the data collected so far) and delegates
// the actual UI + API calls for each step to its own component under
// ./steps/.
//
// tempId lifecycle:
//   Created by Step 2 (school-details), required by every step after.
//   The backend expires it after 30 minutes — if any later step 404s
//   because of that, we reset everything and go back to Step 1 with
//   an explanatory banner (see handleRestart).
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { AuthLayout } from '@/layouts/AuthLayout'
import { StepIndicator } from '@/components/registration/StepIndicator'
import { Step1ChoosePlan }   from './steps/Step1ChoosePlan'
import { Step2SchoolDetails } from './steps/Step2SchoolDetails'
import { Step3AdminDetails }  from './steps/Step3AdminDetails'
import { Step4Review }        from './steps/Step4Review'
import { Step5Payment }       from './steps/Step5Payment'
import { Complete }            from './steps/Complete'

const STEP_LABELS = ['Plan', 'School', 'Admin', 'Review', 'Pay']

// Wizard steps 1-4 fit comfortably in a narrower card; Step 1 (plan grid)
// and Step 4 (review cards) want more breathing room, so we widen the
// AuthLayout card depending on which step is showing.
const STEP_WIDTH = { 1: 760, 2: 640, 3: 480, 4: 760, 5: 480, 6: 480 }

export function RegisterSchool() {
  const [step, setStep] = useState(1)

  // Data collected across steps — carried forward so "Back" doesn't lose anything.
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [schoolForm, setSchoolForm]     = useState(null)
  const [adminForm, setAdminForm]       = useState(null)
  const [tempId, setTempId]             = useState(null)
  const [completeResult, setCompleteResult] = useState(null)

  // Shown as a banner on Step 1 if a later step had to restart the flow
  // (e.g. the 30-minute tempId window expired).
  const [restartMessage, setRestartMessage] = useState('')

  /** handleRestart — wipes all wizard state and returns to Step 1. */
  function handleRestart(message) {
    setSelectedPlan(null)
    setSchoolForm(null)
    setAdminForm(null)
    setTempId(null)
    setRestartMessage(message)
    setStep(1)
  }

  return (
    <AuthLayout maxWidth={STEP_WIDTH[step]}>
      <div style={{ marginBottom: 28 }}>
        <StepIndicator steps={STEP_LABELS} currentStep={Math.min(step, 5)} />
      </div>

      {restartMessage && step === 1 && (
        <div style={{ background: 'var(--warning-light)', border: '1px solid rgba(217,119,6,0.25)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 20 }}>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--warning)' }}>{restartMessage}</p>
        </div>
      )}

      {step === 1 && (
        <Step1ChoosePlan
          initialPlan={selectedPlan}
          onNext={(plan) => { setSelectedPlan(plan); setRestartMessage(''); setStep(2) }}
        />
      )}

      {step === 2 && (
        <Step2SchoolDetails
          plan={selectedPlan}
          initialValues={schoolForm}
          onBack={() => setStep(1)}
          onNext={(newTempId, formValues) => { setTempId(newTempId); setSchoolForm(formValues); setStep(3) }}
        />
      )}

      {step === 3 && (
        <Step3AdminDetails
          tempId={tempId}
          initialValues={adminForm}
          onBack={() => setStep(2)}
          onNext={(formValues) => { setAdminForm(formValues); setStep(4) }}
        />
      )}

      {step === 4 && (
        <Step4Review
          tempId={tempId}
          onBack={() => setStep(3)}
          onNext={() => setStep(5)}
          onRestart={handleRestart}
        />
      )}

      {step === 5 && (
        <Step5Payment
          tempId={tempId}
          adminInfo={adminForm}
          onBack={() => setStep(4)}
          onComplete={(result) => { setCompleteResult(result); setStep(6) }}
          onRestart={handleRestart}
        />
      )}

      {step === 6 && <Complete result={completeResult} />}
    </AuthLayout>
  )
}

export default RegisterSchool
