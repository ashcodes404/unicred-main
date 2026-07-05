// src/pages/registration/steps/Step1ChoosePlan.jsx
// ─────────────────────────────────────────────────────────────
// Registration wizard — Step 1: choose a subscription plan.
// Fetches the plan list from the backend and renders them as
// selectable PlanCards. "Continue" is disabled until one is picked.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { PlanCard } from '@/components/registration/PlanCard'
import { Button } from '@/components/ui/Button'
import { CardLoader } from '@/components/ui/Loader'
import { usePlans } from '@/hooks/useRegistration'

/**
 * Step1ChoosePlan
 *
 * @param {Object} props
 * @param {Object|null} props.initialPlan - Previously chosen plan, if the user went "Back" here
 * @param {(plan: Object) => void} props.onNext - Called with the full plan object once "Continue" is clicked
 */
export function Step1ChoosePlan({ initialPlan, onNext }) {
  // `useState` holds which plan id is currently highlighted, so re-renders
  // reflect the click immediately without waiting on a network round-trip.
  const [selectedId, setSelectedId] = useState(initialPlan?.id ?? null)

  // `usePlans` is our React Query hook — `data` is the plan array once
  // loaded, `isLoading`/`isError` drive the loading/error UI below.
  const { data: plans = [], isLoading, isError } = usePlans()

  const selectedPlan = plans.find((p) => p.id === selectedId)

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        Choose your plan
      </h2>
      <p style={{ margin: '0 0 24px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        Pick the subscription that fits your school. You can change this later from the admin dashboard.
      </p>

      {/* Loading skeletons */}
      {isLoading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {[1, 2, 3].map((i) => <CardLoader key={i} lines={3} />)}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>
            Couldn't load plans. Please check your connection and refresh the page.
          </p>
        </div>
      )}

      {/* Plan grid */}
      {!isLoading && !isError && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              selected={plan.id === selectedId}
              onSelect={setSelectedId}
            />
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="primary"
          size="lg"
          disabled={!selectedPlan}
          onClick={() => onNext(selectedPlan)}
        >
          Continue →
        </Button>
      </div>
    </div>
  )
}

export default Step1ChoosePlan
