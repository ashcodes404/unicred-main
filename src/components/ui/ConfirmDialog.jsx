// src/components/ui/ConfirmDialog.jsx
// ─────────────────────────────────────────────────────────────
// Lightweight confirmation dialog built on the shared Modal.
// Used to guard changes that shouldn't happen accidentally — e.g.
// replacing/removing an uploaded photo, image or PDF, or an admin
// changing a department's HOD.
//
// Usage (controlled):
//   const [ask, setAsk] = useState(false)
//   ...
//   <ConfirmDialog
//     isOpen={ask}
//     title="Change file?"
//     message="Are you sure you want to change this file?"
//     confirmText="Yes, change"
//     onConfirm={() => { setAsk(false); doTheChange() }}
//     onCancel={() => setAsk(false)}
//   />
// ─────────────────────────────────────────────────────────────

import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

export function ConfirmDialog({
  isOpen,
  title          = 'Are you sure?',
  message        = 'Are you sure you want to change this?',
  confirmText    = 'Yes, change',
  cancelText     = 'Cancel',
  confirmVariant = 'primary',
  loading        = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title} maxWidth={400} closeOnBackdrop={!loading}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        {/* Warning glyph */}
        <div
          aria-hidden="true"
          style={{
            width: 36, height: 36, flexShrink: 0,
            borderRadius: '50%',
            background: 'var(--warning-light)',
            border: '1px solid rgba(217,119,6,0.28)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--warning)',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6, paddingTop: 4 }}>
          {message}
        </p>
      </div>

      <Modal.Footer>
        <Button variant="ghost" onClick={onCancel} disabled={loading}>{cancelText}</Button>
        <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>{confirmText}</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ConfirmDialog
