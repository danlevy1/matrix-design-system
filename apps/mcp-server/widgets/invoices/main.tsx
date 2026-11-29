import { useState } from 'react'
import type { InvoicePage, InvoiceStatus } from '../../src/data/schema'
import { mount } from '../shared/mount'
import { ErrorNote, Loading } from '../shared/ui'
import { useWidget } from '../shared/useWidget'
import { InvoicesView } from './InvoicesView'

const INITIAL = { tool: 'list_invoices', args: {} }

function InvoicesApp() {
  const { data, setData, callTool, error } = useWidget<InvoicePage>('invoices', INITIAL)
  const [pending, setPending] = useState<string | null>(null)
  const [actionError, setActionError] = useState<Error | null>(null)

  if (error) return <ErrorNote error={error} />
  if (!data) return <Loading />

  async function run(key: string, fn: () => Promise<void>) {
    setPending(key)
    setActionError(null)
    try {
      await fn()
    } catch (e) {
      setActionError(e as Error)
    } finally {
      setPending(null)
    }
  }

  const query = (overrides: { status?: InvoiceStatus | null; cursor?: string }) => {
    const status = overrides.status === undefined ? data.filters.status : overrides.status
    return {
      ...(status ? { status } : {}),
      ...(data.filters.customer ? { customer: data.filters.customer } : {}),
      ...(overrides.cursor ? { cursor: overrides.cursor } : {}),
    }
  }

  return (
    <>
      <InvoicesView
        page={data}
        pending={pending}
        onFilter={(status) => run('filter', async () => setData(await callTool<InvoicePage>('list_invoices', query({ status }))))}
        onPage={(cursor, direction) => run(direction, async () => setData(await callTool<InvoicePage>('list_invoices', query({ cursor }))))}
        onMarkPaid={(id) =>
          run(id, async () => {
            const { invoice } = await callTool<{ invoice: InvoicePage['items'][number] }>('update_invoice_status', { id, status: 'paid' })
            // The server doesn't persist demo writes, so patch this page locally.
            const before = data.items.find((i) => i.id === id)!
            const count = { ...data.summary.count, [before.status]: data.summary.count[before.status] - 1, paid: data.summary.count.paid + 1 }
            setData({
              ...data,
              items: data.items.map((i) => (i.id === id ? invoice : i)),
              summary: { count, outstandingCents: data.summary.outstandingCents - before.amountCents },
            })
          })
        }
      />
      {actionError && <ErrorNote error={actionError} />}
    </>
  )
}

mount(InvoicesApp)
