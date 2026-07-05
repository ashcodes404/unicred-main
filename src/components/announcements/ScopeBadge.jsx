// src/components/announcements/ScopeBadge.jsx
// ─────────────────────────────────────────────────────────────
// Small pill showing who an announcement was sent to. Shared between the
// list page and the single-announcement detail page so the label/color
// mapping only lives in one place.
//
// "faculty" and "students" are reused by more than one sender role in the
// backend's AnnouncementScope enum (see prisma/schema.prisma in
// unicred-backend) — what they actually mean depends on whether
// departmentId/sessionId are set, not the scope string alone, so this
// component takes the whole announcement (or at least scope+departmentId)
// rather than just a bare scope string.
// ─────────────────────────────────────────────────────────────

import { Badge } from '@/components/ui/Badge'

/**
 * scopeLabel — works out the right label + color for an announcement's
 * audience, given its scope and (for the ambiguous scopes) whether a
 * department is attached.
 * @param {{scope:string, departmentId?:number|null, sessionId?:number|null}} announcement
 * @returns {{label:string, color:string}}
 */
function scopeLabel({ scope, departmentId, sessionId }) {
  switch (scope) {
    case 'school': return { label: 'School-wide', color: 'accent' }
    case 'department': return { label: 'Department', color: 'sky' }
    case 'hods': return { label: 'All HODs', color: 'warning' }
    case 'faculty': return departmentId
      ? { label: 'Faculty (dept)', color: 'sky' }
      : { label: 'All Faculty', color: 'accent' }
    case 'students':
      // sessionId only gets set for a faculty's "students I currently
      // teach" announcements (see announcement.service.js's resolveAudience) —
      // that's the one case where "students" means something narrower than
      // "every student in the department".
      if (sessionId) return { label: 'My students', color: 'success' }
      return departmentId
        ? { label: 'Students (dept)', color: 'sky' }
        : { label: 'All Students', color: 'accent' }
    default: return { label: scope, color: 'muted' }
  }
}

export function ScopeBadge({ scope, departmentId, sessionId }) {
  const cfg = scopeLabel({ scope, departmentId, sessionId })
  return <Badge label={cfg.label} color={cfg.color} />
}

export default ScopeBadge
