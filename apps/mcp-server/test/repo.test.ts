import { decodeCursor, encodeCursor, getMetricsDashboard, getProject, invoices, listInvoices, listUsers, metrics } from '../src/data/repo'
import { invoicePageSchema, invoiceSchema, metricsDashboardSchema, projectDetailSchema } from '../src/data/schema'

describe('fixtures', () => {
  it('validate against the schemas', () => {
    for (const inv of invoices) invoiceSchema.parse(inv)
    expect(metrics).toHaveLength(90)
  })

  it('number invoices in issue order, listed newest first', () => {
    const ids = invoices.map((i) => Number(i.id.slice(4)))
    expect(ids).toEqual([...ids].sort((a, b) => b - a))
  })
})

describe('listInvoices', () => {
  it('paginates with opaque cursors until the end', () => {
    const seen = new Set<string>()
    let cursor: string | undefined
    let pages = 0
    do {
      const page = listInvoices({ cursor, limit: 25 })
      invoicePageSchema.parse(page)
      page.items.forEach((i) => seen.add(i.id))
      cursor = page.nextCursor ?? undefined
      pages++
    } while (cursor)
    expect(pages).toBe(8)
    expect(seen.size).toBe(invoices.length)
  })

  it('filters by status and customer, and keeps counts for every status', () => {
    const page = listInvoices({ status: 'overdue', customer: 'northwind' })
    expect(page.items.every((i) => i.status === 'overdue' && i.customer === 'Northwind Foods')).toBe(true)
    const all = listInvoices({ customer: 'northwind', limit: 50 })
    expect(page.summary).toEqual(all.summary)
    expect(page.summary.count.overdue).toBe(page.total)
  })

  it('treats a junk cursor as the first page', () => {
    expect(decodeCursor('not base64 !!')).toBe(0)
    expect(decodeCursor(encodeCursor(30))).toBe(30)
    expect(listInvoices({ cursor: 'junk' }).offset).toBe(0)
  })
})

describe('getMetricsDashboard', () => {
  it('compares each window with the one before it', () => {
    const d = metricsDashboardSchema.parse(getMetricsDashboard('30d'))
    expect(d.series).toHaveLength(30)
    expect(d.to).toBe(metrics.at(-1)!.date)
    const prevSignups = metrics.slice(30, 60).reduce((s, m) => s + m.signups, 0)
    expect(d.kpis.signups.previous).toBe(prevSignups)
  })

  it('has no previous window for 90d signups, so no change percentage', () => {
    expect(getMetricsDashboard('90d').kpis.signups.changePct).toBeNull()
  })
})

describe('lookups', () => {
  it('finds projects by id or name with their team', () => {
    const byId = projectDetailSchema.parse(getProject('prj_001'))
    expect(getProject(byId.project.name.toUpperCase())?.project.id).toBe('prj_001')
    expect(byId.members.map((m) => m.id)).toEqual(byId.project.memberIds)
    expect(getProject('nope')).toBeUndefined()
  })

  it('searches users by name or email', () => {
    const page = listUsers({ query: 'example.com', limit: 50 })
    expect(page.total).toBe(50)
  })
})
