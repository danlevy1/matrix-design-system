/**
 * Read-only queries over the bundled demo dataset. Pure functions: no I/O, so
 * they run unchanged in the Worker, in tests, and in the widget dev preview.
 */
import customersJson from './fixtures/customers.json'
import invoicesJson from './fixtures/invoices.json'
import metricsJson from './fixtures/metrics.json'
import projectsJson from './fixtures/projects.json'
import usersJson from './fixtures/users.json'
import type {
  Customer,
  DailyMetric,
  Invoice,
  InvoicePage,
  InvoiceStatus,
  ListInvoicesInput,
  MetricsDashboard,
  MetricsRange,
  Project,
  ProjectDetail,
  User,
} from './schema'

export const users = usersJson as User[]
export const customers = customersJson as Customer[]
export const invoices = invoicesJson as Invoice[]
export const projects = projectsJson as Project[]
export const metrics = metricsJson as DailyMetric[]

/** The dataset's "today". Every date is relative to it, so output never drifts. */
export const AS_OF = metrics.at(-1)!.date

const DEFAULT_LIMIT = 10

/** Cursors are base64 offsets. Opaque to clients, trivial for a demo. */
export const encodeCursor = (offset: number) => btoa(`o:${offset}`)
export function decodeCursor(cursor: string | undefined): number {
  if (!cursor) return 0
  try {
    const n = Number(atob(cursor).replace(/^o:/, ''))
    return Number.isInteger(n) && n >= 0 ? n : 0
  } catch {
    return 0
  }
}

export function paginate<T>(all: T[], cursor?: string, limit = DEFAULT_LIMIT) {
  const offset = decodeCursor(cursor)
  const items = all.slice(offset, offset + limit)
  const next = offset + limit
  return {
    items,
    offset,
    total: all.length,
    nextCursor: next < all.length ? encodeCursor(next) : null,
    prevCursor: offset > 0 ? encodeCursor(Math.max(0, offset - limit)) : null,
  }
}

const includes = (haystack: string, needle: string) => haystack.toLowerCase().includes(needle.toLowerCase())

export function listInvoices(input: ListInvoicesInput = {}): InvoicePage {
  const { status, customer, cursor, limit } = input
  const matching = invoices.filter(
    (inv) =>
      (!status || inv.status === status) &&
      (!customer || inv.customerId === customer || includes(inv.customer, customer)),
  )
  // Summary covers the customer filter but not the status filter, so the
  // widget's status tabs can show a count for every status.
  const scope = customer ? invoices.filter((inv) => inv.customerId === customer || includes(inv.customer, customer)) : invoices
  const count = { paid: 0, open: 0, overdue: 0, void: 0 } satisfies Record<InvoiceStatus, number>
  let outstandingCents = 0
  for (const inv of scope) {
    count[inv.status]++
    if (inv.status === 'open' || inv.status === 'overdue') outstandingCents += inv.amountCents
  }
  return {
    ...paginate(matching, cursor, limit),
    filters: { status: status ?? null, customer: customer ?? null },
    summary: { count, outstandingCents },
  }
}

export function getInvoice(id: string): Invoice | undefined {
  return invoices.find((inv) => inv.id.toLowerCase() === id.toLowerCase())
}

export function listUsers(
  input: { role?: User['role']; status?: User['status']; team?: string; query?: string; cursor?: string; limit?: number } = {},
) {
  const { role, status, team, query, cursor, limit } = input
  const matching = users.filter(
    (u) =>
      (!role || u.role === role) &&
      (!status || u.status === status) &&
      (!team || u.team.toLowerCase() === team.toLowerCase()) &&
      (!query || includes(u.name, query) || includes(u.email, query)),
  )
  return paginate(matching, cursor, limit)
}

export function listProjects(input: { status?: Project['status']; cursor?: string; limit?: number } = {}) {
  const matching = projects.filter((p) => !input.status || p.status === input.status)
  return paginate(matching, input.cursor, input.limit)
}

export function getProject(idOrName: string): ProjectDetail | undefined {
  const project = projects.find((p) => p.id === idOrName || p.name.toLowerCase() === idOrName.toLowerCase())
  if (!project) return undefined
  const byId = new Map(users.map((u) => [u.id, u]))
  return {
    project,
    owner: byId.get(project.ownerId)!,
    members: project.memberIds.map((id) => byId.get(id)!).filter(Boolean),
  }
}

const RANGE_DAYS: Record<MetricsRange, number> = { '7d': 7, '30d': 30, '90d': 90 }

function changePct(current: number, previous: number) {
  return previous === 0 ? null : Math.round(((current - previous) / previous) * 1000) / 10
}

export function getMetricsDashboard(range: MetricsRange = '30d'): MetricsDashboard {
  const days = RANGE_DAYS[range]
  const series = metrics.slice(-days)
  // The previous window of the same length; shorter (or empty) at the start of the data.
  const previous = metrics.slice(Math.max(0, metrics.length - days * 2), metrics.length - days)
  const sum = (xs: DailyMetric[], k: 'signups' | 'churned') => xs.reduce((s, m) => s + m[k], 0)
  const last = (xs: DailyMetric[], k: 'mrrCents' | 'activeUsers') => xs.at(-1)?.[k] ?? 0
  const kpi = (current: number, prev: number) => ({ current, previous: prev, changePct: changePct(current, prev) })
  return {
    range,
    from: series[0]!.date,
    to: series.at(-1)!.date,
    kpis: {
      mrrCents: kpi(last(series, 'mrrCents'), previous.length ? last(previous, 'mrrCents') : series[0]!.mrrCents),
      activeUsers: kpi(last(series, 'activeUsers'), previous.length ? last(previous, 'activeUsers') : series[0]!.activeUsers),
      signups: kpi(sum(series, 'signups'), sum(previous, 'signups')),
      churned: kpi(sum(series, 'churned'), sum(previous, 'churned')),
    },
    series,
  }
}

export const formatUsd = (cents: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 ? 2 : 0 }).format(
    cents / 100,
  )
