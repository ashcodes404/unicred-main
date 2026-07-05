// src/pages/registration/steps/Complete.jsx
// ─────────────────────────────────────────────────────────────
// Registration wizard — final screen after /verify-payment succeeds.
// Shows a success state and sends the new Admin to the login page.
// ─────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/config/constants'

/**
 * Complete
 *
 * @param {Object} props
 * @param {{schoolId?:string|number, adminEmail?:string, loginUrl?:string}} props.result
 *        - The payload returned by /verify-payment on success
 */
export function Complete({ result }) {
  // Always use our own client-side login route (/auth/login), NOT the
  // backend's loginUrl. The backend returns loginUrl relative to itself
  // (e.g. "/login"), which doesn't match this SPA's actual route and
  // 404s. result.loginUrl is intentionally unused for navigation here.
  const loginHref = ROUTES.LOGIN

  return (
    <div style={{ textAlign: 'center', padding: '12px 0' }}>
      {/* Success icon */}
      <div style={{
        width: 64, height: 64, borderRadius: '50%', margin: '0 auto 20px',
        background: 'var(--success-light)', border: '1px solid rgba(52,211,153,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <h2 style={{ margin: '0 0 8px', fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        Registration completed!
      </h2>
      <p style={{ margin: '0 0 24px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        Your school has been set up successfully.
        {result?.adminEmail && (
          <> Sign in with <strong style={{ color: 'var(--text-primary)' }}>{result.adminEmail}</strong> to get started.</>
        )}
      </p>

      <Link to={loginHref} style={{ textDecoration: 'none' }}>
        <Button variant="primary" size="lg">
          Go to login →
        </Button>
      </Link>
    </div>
  )
}

export default Complete
