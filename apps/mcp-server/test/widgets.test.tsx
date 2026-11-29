// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { DashboardView } from '../widgets/dashboard/DashboardView'
import { InvoicesView } from '../widgets/invoices/InvoicesView'
import { ProjectView } from '../widgets/project/ProjectView'
import { getMetricsDashboard, getProject, listInvoices } from '../src/data/repo'

const noop = () => {}

describe('InvoicesView', () => {
  it('renders a row per invoice with Mark paid only on unpaid ones', () => {
    const page = listInvoices({ limit: 10 })
    render(<InvoicesView page={page} pending={null} onFilter={noop} onPage={noop} onMarkPaid={noop} />)
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows).toHaveLength(10)
    const unpaid = page.items.filter((i) => i.status === 'open' || i.status === 'overdue').length
    expect(screen.queryAllByRole('button', { name: 'Mark paid' })).toHaveLength(unpaid)
    expect(screen.getByText(`1–10 of ${page.total}`)).toBeInTheDocument()
  })

  it('wires filters, paging and Mark paid to callbacks', () => {
    const page = listInvoices({ status: 'overdue', limit: 5 })
    const onFilter = vi.fn()
    const onPage = vi.fn()
    const onMarkPaid = vi.fn()
    render(<InvoicesView page={page} pending={null} onFilter={onFilter} onPage={onPage} onMarkPaid={onMarkPaid} />)

    const filters = screen.getByRole('group', { name: 'Filter by status' })
    expect(within(filters).getByRole('button', { pressed: true })).toHaveTextContent(/overdue/i)
    fireEvent.click(within(filters).getByRole('button', { name: /all/i }))
    expect(onFilter).toHaveBeenCalledWith(null)

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onPage).toHaveBeenCalledWith(page.nextCursor, 'next')

    fireEvent.click(screen.getAllByRole('button', { name: 'Mark paid' })[0]!)
    expect(onMarkPaid).toHaveBeenCalledWith(page.items[0]!.id)
  })

  it('shows a spinner on the invoice being updated', () => {
    const page = listInvoices({ status: 'overdue', limit: 2 })
    render(<InvoicesView page={page} pending={page.items[0]!.id} onFilter={noop} onPage={noop} onMarkPaid={noop} />)
    expect(screen.getAllByRole('button', { name: 'Mark paid' })[0]).toHaveAttribute('aria-busy', 'true')
  })
})

describe('DashboardView', () => {
  it('shows the four KPIs and both charts, and switches range', () => {
    const onRange = vi.fn()
    render(<DashboardView data={getMetricsDashboard('30d')} pending={null} onRange={onRange} />)
    for (const label of ['MRR', 'Active users', 'Signups', 'Churned']) expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: '7d' }))
    expect(onRange).toHaveBeenCalledWith('7d')
  })
})

describe('ProjectView', () => {
  it('lists the team and hides the chat action when the host cannot take messages', () => {
    const data = getProject('prj_001')!
    const { rerender } = render(<ProjectView data={data} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(data.members.length)
    expect(screen.queryByRole('button', { name: /status update/i })).toBeNull()
    const ask = vi.fn()
    rerender(<ProjectView data={data} onAskForUpdate={ask} />)
    fireEvent.click(screen.getByRole('button', { name: /status update/i }))
    expect(ask).toHaveBeenCalled()
  })
})
