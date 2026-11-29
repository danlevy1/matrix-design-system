import { Button } from '@matrix/react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import type { InvoicePage, InvoiceStatus } from '../../src/data/schema'
import { css } from '../../styled-system/css'
import { Badge, Empty, Shell, formatDate, formatUsd, table, type BadgeTone } from '../shared/ui'

const STATUS_TONE: Record<InvoiceStatus, BadgeTone> = { paid: 'accent', open: 'neutral', overdue: 'danger', void: 'neutral' }
const FILTERS: (InvoiceStatus | null)[] = [null, 'overdue', 'open', 'paid', 'void']

export interface InvoicesViewProps {
  page: InvoicePage
  /** Which control is waiting on the server: 'prev', 'next', 'filter', or an invoice id. */
  pending: string | null
  onFilter: (status: InvoiceStatus | null) => void
  onPage: (cursor: string, direction: 'prev' | 'next') => void
  onMarkPaid: (id: string) => void
}

export function InvoicesView({ page, pending, onFilter, onPage, onMarkPaid }: InvoicesViewProps) {
  const { count, outstandingCents } = page.summary
  const all = Object.values(count).reduce((a, b) => a + b, 0)
  return (
    <Shell
      title="Invoices"
      subtitle={
        <>
          {formatUsd(outstandingCents)} outstanding across {count.open + count.overdue} invoices
          {page.filters.customer && <> for “{page.filters.customer}”</>}
        </>
      }
    >
      <div role="group" aria-label="Filter by status" className={css({ display: 'flex', gap: '1.5', flexWrap: 'wrap' })}>
        {FILTERS.map((status) => {
          const active = page.filters.status === status
          return (
            <Button
              key={status ?? 'all'}
              size="sm"
              variant={active ? 'soft' : 'ghost'}
              tone={status === 'overdue' ? 'danger' : 'neutral'}
              aria-pressed={active}
              disabled={pending === 'filter'}
              onClick={() => !active && onFilter(status)}
            >
              <span className={css({ textTransform: 'capitalize' })}>{status ?? 'All'}</span>
              <span className={css({ color: 'fg.muted', fontVariantNumeric: 'tabular-nums' })}>{status ? count[status] : all}</span>
            </Button>
          )
        })}
      </div>

      {page.items.length === 0 ? (
        <Empty>No invoices match.</Empty>
      ) : (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead>
              <tr>
                <th className={table.th}>Invoice</th>
                <th className={table.th}>Customer</th>
                <th className={`${table.th} ${table.num}`}>Amount</th>
                <th className={table.th}>Status</th>
                <th className={table.th}>Due</th>
                <th className={table.th}>
                  <span className={css({ srOnly: true })}>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {page.items.map((inv) => (
                <tr key={inv.id} className={table.row}>
                  <td className={`${table.td} ${css({ fontFamily: 'mono', fontSize: 'xs' })}`}>{inv.id}</td>
                  <td className={table.td}>{inv.customer}</td>
                  <td className={`${table.td} ${table.num}`}>{formatUsd(inv.amountCents)}</td>
                  <td className={table.td}>
                    <Badge tone={STATUS_TONE[inv.status]}>{inv.status}</Badge>
                  </td>
                  <td className={`${table.td} ${css({ whiteSpace: 'nowrap', color: 'fg.muted' })}`}>
                    {inv.status === 'paid' && inv.paidAt ? `Paid ${formatDate(inv.paidAt)}` : formatDate(inv.dueAt)}
                  </td>
                  <td className={`${table.td} ${css({ textAlign: 'right' })}`}>
                    {(inv.status === 'open' || inv.status === 'overdue') && (
                      <Button
                        size="xs"
                        variant="outline"
                        tone="neutral"
                        startIcon={<Check />}
                        loading={pending === inv.id}
                        onClick={() => onMarkPaid(inv.id)}
                      >
                        Mark paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className={css({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2' })}>
        <p className={css({ color: 'fg.muted', fontSize: 'xs' })} aria-live="polite">
          {page.total === 0 ? 'No invoices' : `${page.offset + 1}–${page.offset + page.items.length} of ${page.total}`}
        </p>
        <div className={css({ display: 'flex', gap: '1.5' })}>
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            startIcon={<ChevronLeft />}
            disabled={!page.prevCursor}
            loading={pending === 'prev'}
            onClick={() => page.prevCursor && onPage(page.prevCursor, 'prev')}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            endIcon={<ChevronRight />}
            disabled={!page.nextCursor}
            loading={pending === 'next'}
            spinnerPlacement="end"
            onClick={() => page.nextCursor && onPage(page.nextCursor, 'next')}
          >
            Next
          </Button>
        </div>
      </footer>
    </Shell>
  )
}
