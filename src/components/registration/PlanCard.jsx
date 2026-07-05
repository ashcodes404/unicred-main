// src/components/registration/PlanCard.jsx
// ─────────────────────────────────────────────────────────────
// Reusable subscription-plan card.
//
// Used in TWO places:
//   1. Registration wizard Step 1 (public) — school picks a plan
//   2. Admin → Subscription → Renew flow — admin picks a plan to renew into
//
// Purely presentational: it's given a plan object and reports back
// which one was clicked via onSelect. It doesn't know or care which
// flow it's being used in.
// ─────────────────────────────────────────────────────────────

/**
 * formatPrice — turns a number into "₹1,499" style Indian currency text.
 * @param {number} price
 * @returns {string}
 */
function formatPrice(price) {
  const n = Number(price) || 0
  return `₹${n.toLocaleString('en-IN')}`
}

/**
 * durationLabel — "1 month" / "12 months" from a plan's durationMonths.
 * @param {number} months
 * @returns {string}
 */
function durationLabel(months) {
  if (!months) return ''
  return months === 1 ? '1 month' : `${months} months`
}

/**
 * PlanCard
 *
 * @param {Object}   props
 * @param {Object}   props.plan       - { id, name, price, durationMonths, description?, features? }
 * @param {boolean}  [props.selected] - Highlights the card as chosen
 * @param {boolean}  [props.disabled] - Greys the card out and blocks clicks (e.g. while submitting)
 * @param {Function} props.onSelect   - Called with plan.id when the card is clicked
 */
export function PlanCard({ plan, selected = false, disabled = false, onSelect }) {
  const { name, price, durationMonths, description, features } = plan

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(plan.id)}
      className="card-hover"
      style={{
        display:        'flex',
        flexDirection:  'column',
        gap:             14,
        textAlign:      'left',
        width:          '100%',
        padding:        '22px 20px',
        borderRadius:   'var(--radius-lg)',
        cursor:         disabled ? 'not-allowed' : 'pointer',
        opacity:        disabled ? 0.6 : 1,
        background:     selected ? 'var(--accent-light)' : 'var(--bg-surface)',
        border:         `2px solid ${selected ? 'var(--accent)' : 'var(--border-subtle)'}`,
        boxShadow:      selected ? 'var(--shadow-accent)' : 'var(--shadow-sm)',
      }}
    >
      {/* Header row: name + selected check */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
          {name}
        </h3>
        <div
          aria-hidden="true"
          style={{
            width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: selected ? 'var(--accent)' : 'transparent',
            border: `2px solid ${selected ? 'var(--accent)' : 'var(--border-strong)'}`,
          }}
        >
          {selected && (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
      </div>

      {/* Price */}
      <div>
        <span style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-accent)', fontFamily: 'var(--font-display)' }}>
          {formatPrice(price)}
        </span>
        {durationMonths ? (
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 6 }}>
            / {durationLabel(durationMonths)}
          </span>
        ) : null}
      </div>

      {/* Optional description */}
      {description && (
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {description}
        </p>
      )}

      {/* Optional feature list */}
      {Array.isArray(features) && features.length > 0 && (
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {features.map((f, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {f}
            </li>
          ))}
        </ul>
      )}
    </button>
  )
}

export default PlanCard
