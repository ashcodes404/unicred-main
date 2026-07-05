// src/components/subscription/SubscriptionExpiredScreen.jsx
// ─────────────────────────────────────────────────────────────
// Full-page block shown in place of the admin dashboard when the
// backend has told us (via a 403 on any admin route) that this
// school's subscription has expired. Every admin page is locked
// except /admin/subscription itself, where the Renew flow lives —
// AppShell decides that exception, this component just renders
// the message and a link there.
// ─────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'

export function SubscriptionExpiredScreen() {
  const { logout, loading: logoutLoading } = useAuth()

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        textAlign: 'center',
        background: 'var(--bg-mesh)',
      }}
    >
      <div
        style={{
          width: 72, height: 72, borderRadius: '50%', marginBottom: 20,
          background: 'var(--warning-light)', border: '1px solid rgba(217,119,6,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <h1 style={{ margin: '0 0 10px', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        Your subscription has expired
      </h1>
      <p style={{ margin: '0 0 28px', fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 420, lineHeight: 1.6 }}>
        Access to the dashboard is paused until your plan is renewed. Renew now to restore full access for your school.
      </p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/admin/subscription" style={{ textDecoration: 'none' }}>
          <Button variant="primary" size="lg">Renew subscription →</Button>
        </Link>
        <Button variant="ghost" onClick={logout} loading={logoutLoading} loadingText="Signing out…">
          Sign out
        </Button>
      </div>
    </div>
  )
}

export default SubscriptionExpiredScreen
