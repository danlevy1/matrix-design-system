/**
 * Zod schemas for the demo dataset and for every tool's input and
 * `structuredContent`. Widgets import the inferred types from here too.
 */
import { z } from 'zod'

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['admin', 'member', 'viewer']),
  status: z.enum(['active', 'invited', 'suspended']),
  team: z.string(),
  createdAt: date,
})

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  plan: z.enum(['starter', 'growth', 'enterprise']),
  seats: z.number().int(),
})

export const invoiceStatus = z.enum(['paid', 'open', 'overdue', 'void'])

export const invoiceSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  customer: z.string(),
  amountCents: z.number().int(),
  currency: z.literal('USD'),
  status: invoiceStatus,
  issuedAt: date,
  dueAt: date,
  paidAt: date.optional(),
})

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(['active', 'paused', 'completed']),
  ownerId: z.string(),
  memberIds: z.array(z.string()),
  progress: z.number().min(0).max(100),
  budgetCents: z.number().int(),
  spentCents: z.number().int(),
  startDate: date,
  dueDate: date,
})

export const dailyMetricSchema = z.object({
  date,
  mrrCents: z.number().int(),
  activeUsers: z.number().int(),
  signups: z.number().int(),
  churned: z.number().int(),
})

export type User = z.infer<typeof userSchema>
export type Customer = z.infer<typeof customerSchema>
export type Invoice = z.infer<typeof invoiceSchema>
export type InvoiceStatus = z.infer<typeof invoiceStatus>
export type Project = z.infer<typeof projectSchema>
export type DailyMetric = z.infer<typeof dailyMetricSchema>

// ---- Tool inputs -----------------------------------------------------------

const cursor = z.string().optional().describe('Opaque cursor from a previous page’s `nextCursor`.')
const limit = z.number().int().min(1).max(50).optional().describe('Page size, 1–50. Default 10.')

export const listInvoicesInput = z.object({
  status: invoiceStatus.optional().describe('Only invoices with this status.'),
  customer: z.string().optional().describe('Case-insensitive match on customer name or id.'),
  cursor,
  limit,
})

export const listUsersInput = z.object({
  role: userSchema.shape.role.optional(),
  status: userSchema.shape.status.optional(),
  team: z.string().optional(),
  query: z.string().optional().describe('Case-insensitive match on name or email.'),
  cursor,
  limit,
})

export const listProjectsInput = z.object({
  status: projectSchema.shape.status.optional(),
  cursor,
  limit,
})

export const getProjectInput = z.object({
  projectId: z.string().describe('Project id such as `prj_001`, or its exact name.'),
})

export const metricsRange = z.enum(['7d', '30d', '90d'])
export const getMetricsInput = z.object({
  range: metricsRange.optional().describe('Window to summarize. Default 30d.'),
})

export const updateInvoiceStatusInput = z.object({
  id: z.string(),
  status: z.enum(['paid', 'void']),
})

// ---- Tool outputs (structuredContent) --------------------------------------

const page = { offset: z.number().int(), total: z.number().int(), nextCursor: z.string().nullable(), prevCursor: z.string().nullable() }

export const invoicePageSchema = z.object({
  ...page,
  items: z.array(invoiceSchema),
  filters: z.object({ status: invoiceStatus.nullable(), customer: z.string().nullable() }),
  summary: z.object({
    count: z.record(invoiceStatus, z.number().int()),
    outstandingCents: z.number().int(),
  }),
})

export const userPageSchema = z.object({ ...page, items: z.array(userSchema) })
export const projectPageSchema = z.object({ ...page, items: z.array(projectSchema) })

export const projectDetailSchema = z.object({
  project: projectSchema,
  owner: userSchema,
  members: z.array(userSchema),
})

const kpi = z.object({ current: z.number(), previous: z.number(), changePct: z.number().nullable() })
export const metricsDashboardSchema = z.object({
  range: metricsRange,
  from: date,
  to: date,
  kpis: z.object({ mrrCents: kpi, activeUsers: kpi, signups: kpi, churned: kpi }),
  series: z.array(dailyMetricSchema),
})

export const updateInvoiceStatusSchema = z.object({
  invoice: invoiceSchema,
  note: z.string(),
})

export type InvoicePage = z.infer<typeof invoicePageSchema>
export type UserPage = z.infer<typeof userPageSchema>
export type ProjectPage = z.infer<typeof projectPageSchema>
export type ProjectDetail = z.infer<typeof projectDetailSchema>
export type MetricsDashboard = z.infer<typeof metricsDashboardSchema>
export type MetricsRange = z.infer<typeof metricsRange>
export type ListInvoicesInput = z.infer<typeof listInvoicesInput>
