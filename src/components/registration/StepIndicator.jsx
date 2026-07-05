// src/components/registration/StepIndicator.jsx
// ─────────────────────────────────────────────────────────────
// Horizontal progress indicator for the registration wizard.
// Purely presentational — the wizard container owns the actual
// step number and just tells this component where to draw the line.
// ─────────────────────────────────────────────────────────────

/**
 * StepIndicator
 *
 * @param {Object} props
 * @param {string[]} props.steps        - Labels, in order, e.g. ["Plan","School","Admin","Review","Pay"]
 * @param {number}   props.currentStep  - 1-indexed current step number
 */
export function StepIndicator({ steps, currentStep }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', width: '100%', marginBottom: 8 }}>
      {steps.map((label, i) => {
        const stepNum   = i + 1
        const isDone    = stepNum < currentStep
        const isCurrent = stepNum === currentStep
        const isLast    = i === steps.length - 1

        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center', flex: isLast ? '0 0 auto' : '1 1 auto' }}>
            {/* Circle + label */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <div
                style={{
                  width: 30, height: 30, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.78rem', fontWeight: 700,
                  transition: 'background 0.2s, border-color 0.2s, color 0.2s',
                  background: isDone || isCurrent ? 'var(--accent)' : 'var(--bg-elevated)',
                  border: `2px solid ${isDone || isCurrent ? 'var(--accent)' : 'var(--border-default)'}`,
                  color: isDone || isCurrent ? '#fff' : 'var(--text-muted)',
                }}
              >
                {isDone ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : stepNum}
              </div>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: isCurrent ? 700 : 500,
                  color: isCurrent ? 'var(--text-primary)' : 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
            </div>

            {/* Connector line to the next step */}
            {!isLast && (
              <div
                style={{
                  flex: 1,
                  height: 2,
                  margin: '0 6px',
                  marginBottom: 20, // aligns with circle centre, above the label
                  background: isDone ? 'var(--accent)' : 'var(--border-default)',
                  transition: 'background 0.2s',
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default StepIndicator
