// src/pages/admin/invoices/InvoicesPage.jsx
// ─────────────────────────────────────────────────────────────
// Admin page: paginated invoice list with per-row PDF download.
//
// Data flow:
//   useInvoices(page)      → GET /api/admin/invoices?page=&limit=
//   useDownloadInvoice()   → GET /api/admin/invoices/:id/download (blob)
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Pager } from '@/components/ui/Pager'
import { TableLoader } from '@/components/ui/Loader'
import { useInvoices, useDownloadInvoice } from '@/hooks/useInvoices'
import { formatDate } from '@/utils/formatters'

// One row's download button owns its own loading state so clicking
// "Download" on row 3 doesn't spin every other row's button too.
function DownloadButton({ invoice }) {
  const { mutate: download, isPending } = useDownloadInvoice()
  return (
    <Button
      size="sm"
      variant="secondary"
      loading={isPending}
      loadingText="Downloading…"
      onClick={() => download({ id: invoice.id, invoiceNumber: invoice.invoiceNumber })}
    >
      Download PDF
    </Button>
  )
}

export default function InvoicesPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading, isError } = useInvoices(page)

  const rows = data?.rows ?? []
  const totalPages = data?.pagination?.totalPages ?? 1

  return (
    <div>
      <PageHeader title="Invoices" subtitle="View and download your school's billing invoices" />

      {isError && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>Failed to load invoices. Please refresh the page.</p>
        </div>
      )}

      {isLoading && <TableLoader rows={6} cols={4} />}

      {!isLoading && !isError && (
        <div className="flat-card" style={{ overflow: 'hidden' }}>
          {/* Header row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr auto', gap: 16, padding: '11px 20px', background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)' }}>
            {['Invoice #', 'Date', 'Amount', ''].map((h) => (
              <span key={h} style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
            ))}
          </div>

          {/* Empty state */}
          {rows.length === 0 && (
            <div style={{ padding: '64px 24px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No invoices yet.</p>
            </div>
          )}

          {/* Rows */}
          {rows.map((invoice, idx) => (
            <div
              key={invoice.id}
              style={{
                display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr auto', gap: 16, alignItems: 'center',
                padding: '14px 20px',
                borderBottom: idx < rows.length - 1 ? '1px solid var(--border-subtle)' : 'none',
              }}
            >
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {invoice.invoiceNumber || `#${invoice.id}`}
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {formatDate(invoice.createdAt)}
              </span>
              {/* totalAmount (GST-inclusive) is what was actually charged —
                  confirmed against the Invoice Prisma model; `amount` there
                  is the pre-tax base, not the invoiced total. */}
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-accent)' }}>
                ₹{Number(invoice.totalAmount ?? invoice.amount ?? 0).toLocaleString('en-IN')}
              </span>
              <DownloadButton invoice={invoice} />
            </div>
          ))}
        </div>
      )}

      {!isLoading && !isError && (
        <Pager page={page} totalPages={totalPages} onPrev={() => setPage((p) => p - 1)} onNext={() => setPage((p) => p + 1)} />
      )}
    </div>
  )
}
