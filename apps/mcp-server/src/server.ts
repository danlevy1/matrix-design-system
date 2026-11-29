/**
 * The Matrix demo MCP server. `createServer()` builds a fresh, fully
 * registered McpServer. The Worker calls it once per request, and tests
 * connect to it in memory.
 */
import { RESOURCE_MIME_TYPE, registerAppResource, registerAppTool } from '@modelcontextprotocol/ext-apps/server'
import { McpServer, ResourceTemplate, type CallToolResult } from '@modelcontextprotocol/server'
import { z } from 'zod'
import { matrixComponents, matrixKit, matrixManifest, matrixVersion, widgetHtml } from './generated/assets'
import {
  AS_OF,
  formatUsd,
  getInvoice,
  getMetricsDashboard,
  getProject,
  listInvoices,
  listProjects,
  listUsers,
} from './data/repo'
import {
  getMetricsInput,
  getProjectInput,
  invoicePageSchema,
  listInvoicesInput,
  listProjectsInput,
  listUsersInput,
  metricsDashboardSchema,
  projectDetailSchema,
  projectPageSchema,
  updateInvoiceStatusInput,
  updateInvoiceStatusSchema,
  userPageSchema,
} from './data/schema'

export const WIDGET_URIS = {
  invoices: 'ui://matrix/invoices.html',
  dashboard: 'ui://matrix/dashboard.html',
  project: 'ui://matrix/project.html',
} as const

const KIT_URI = 'matrix://kit/matrix-kit.md'
const MANIFEST_URI = 'matrix://kit/manifest.json'

const INSTRUCTIONS = `Demo SaaS data (users, customers, invoices, projects, daily metrics) for the Matrix design system. All data is fake and fixed; "today" is ${AS_OF}.
- list_invoices, get_metrics_dashboard and get_project render interactive Matrix widgets in hosts that support MCP Apps. Elsewhere, use their structured results.
- To build your own UI from this data, read ${KIT_URI} first and follow its rules, or use the build_matrix_artifact prompt.`

/** Text for hosts without structuredContent support: a summary line plus the JSON. */
function result<T extends Record<string, unknown>>(summary: string, data: T): CallToolResult {
  return {
    content: [{ type: 'text', text: `${summary}\n\n${JSON.stringify(data)}` }],
    structuredContent: data,
  }
}

const notFound = (what: string): CallToolResult => ({
  content: [{ type: 'text', text: `${what} not found.` }],
  isError: true,
})

const readOnly = { readOnlyHint: true, openWorldHint: false } as const

export function createServer(): McpServer {
  const server = new McpServer(
    { name: 'matrix-demo-data', title: 'Matrix demo data', version: matrixVersion },
    { instructions: INSTRUCTIONS },
  )

  // ---- Tools with a widget --------------------------------------------------

  registerAppTool(
    server,
    'list_invoices',
    {
      title: 'List invoices',
      description:
        'Invoices, newest first, with per-status counts and the outstanding total. Filter by status or customer; paginate with `cursor`. Shows an invoice table.',
      inputSchema: listInvoicesInput,
      outputSchema: invoicePageSchema,
      annotations: readOnly,
      _meta: { ui: { resourceUri: WIDGET_URIS.invoices } },
    },
    async (args) => {
      const page = listInvoices(args)
      const scope = [args.status, args.customer && `for “${args.customer}”`].filter(Boolean).join(' ')
      return result(
        `${page.total} ${scope ? scope + ' ' : ''}invoice(s); showing ${page.items.length}. Outstanding: ${formatUsd(page.summary.outstandingCents)}.`,
        page,
      )
    },
  )

  registerAppTool(
    server,
    'get_metrics_dashboard',
    {
      title: 'Metrics dashboard',
      description:
        'Business KPIs (MRR, active users, signups, churn) for the last 7, 30 or 90 days, each compared with the previous period, plus the daily series. Shows a dashboard.',
      inputSchema: getMetricsInput,
      outputSchema: metricsDashboardSchema,
      annotations: readOnly,
      _meta: { ui: { resourceUri: WIDGET_URIS.dashboard } },
    },
    async ({ range }) => {
      const d = getMetricsDashboard(range)
      const pct = (n: number | null) => (n === null ? 'n/a' : `${n > 0 ? '+' : ''}${n}%`)
      return result(
        `${d.range} (${d.from} → ${d.to}): MRR ${formatUsd(d.kpis.mrrCents.current)} (${pct(d.kpis.mrrCents.changePct)}), ${d.kpis.activeUsers.current} active users, ${d.kpis.signups.current} signups, ${d.kpis.churned.current} churned.`,
        d,
      )
    },
  )

  registerAppTool(
    server,
    'get_project',
    {
      title: 'Get project',
      description: 'One project with its owner, members, progress and budget. Shows a project card. Use list_projects to find ids.',
      inputSchema: getProjectInput,
      outputSchema: projectDetailSchema,
      annotations: readOnly,
      _meta: { ui: { resourceUri: WIDGET_URIS.project } },
    },
    async ({ projectId }) => {
      const detail = getProject(projectId)
      if (!detail) return notFound(`Project “${projectId}”`)
      const { project: p } = detail
      return result(
        `${p.name} (${p.status}), ${p.progress}% done, ${formatUsd(p.spentCents)} of ${formatUsd(p.budgetCents)} spent, due ${p.dueDate}. Owner: ${detail.owner.name}.`,
        detail,
      )
    },
  )

  // ---- Data-only tools ------------------------------------------------------

  server.registerTool(
    'list_users',
    {
      title: 'List users',
      description: 'Workspace users. Filter by role, status, team or a name/email query; paginate with `cursor`.',
      inputSchema: listUsersInput,
      outputSchema: userPageSchema,
      annotations: readOnly,
    },
    async (args) => {
      const page = listUsers(args)
      return result(`${page.total} user(s); showing ${page.items.length}.`, page)
    },
  )

  server.registerTool(
    'list_projects',
    {
      title: 'List projects',
      description: 'Projects with status, progress and budget. Filter by status; paginate with `cursor`.',
      inputSchema: listProjectsInput,
      outputSchema: projectPageSchema,
      annotations: readOnly,
    },
    async (args) => {
      const page = listProjects(args)
      return result(`${page.total} project(s); showing ${page.items.length}.`, page)
    },
  )

  server.registerTool(
    'update_invoice_status',
    {
      title: 'Update invoice status',
      description:
        'Mark an open or overdue invoice as paid, or void it. Demo only: the change is returned but not saved, so the next call sees the original data.',
      inputSchema: updateInvoiceStatusInput,
      outputSchema: updateInvoiceStatusSchema,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ id, status }) => {
      const invoice = getInvoice(id)
      if (!invoice) return notFound(`Invoice “${id}”`)
      if (invoice.status === 'paid' || invoice.status === 'void') {
        return {
          content: [{ type: 'text', text: `${invoice.id} is already ${invoice.status}.` }],
          isError: true,
        }
      }
      const updated = { ...invoice, status, ...(status === 'paid' ? { paidAt: AS_OF } : {}) }
      return result(`${updated.id} marked ${status} (demo: not saved).`, {
        invoice: updated,
        note: 'Demo data: this change is not persisted.',
      })
    },
  )

  // ---- Widget resources -----------------------------------------------------

  for (const [name, uri] of Object.entries(WIDGET_URIS) as [keyof typeof WIDGET_URIS, string][]) {
    registerAppResource(
      server,
      `Matrix ${name} widget`,
      uri,
      { description: `MCP Apps view for the ${name} tool, built with @matrix/react.` },
      async () => ({ contents: [{ uri, mimeType: RESOURCE_MIME_TYPE, text: widgetHtml[name] }] }),
    )
  }

  // ---- Matrix kit resources (for models building their own artifacts) -------

  server.registerResource(
    'Matrix kit',
    KIT_URI,
    {
      title: 'Matrix artifact kit',
      description: 'Rules plus every Matrix component as a single-file React artifact. Read before building a Matrix UI.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: matrixKit }] }),
  )

  server.registerResource(
    'Matrix component manifest',
    MANIFEST_URI,
    { title: 'Matrix component manifest', description: 'Machine-readable list of Matrix artifact components.', mimeType: 'application/json' },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: matrixManifest }] }),
  )

  server.registerResource(
    'Matrix component',
    new ResourceTemplate('matrix://components/{name}', {
      list: async () => ({
        resources: Object.entries(matrixComponents).map(([name, c]) => ({
          uri: `matrix://components/${name}`,
          name: `${name}.jsx`,
          description: c.description,
          mimeType: 'text/jsx',
        })),
      }),
    }),
    { title: 'Matrix component source', description: 'One self-contained Matrix component (`<Name>.jsx`, imports only react).', mimeType: 'text/jsx' },
    async (uri, { name }) => {
      const key = String(Array.isArray(name) ? name[0] : name).replace(/\.jsx$/, '')
      const component = matrixComponents[key]
      if (!component) throw new Error(`Unknown Matrix component “${key}”. Known: ${Object.keys(matrixComponents).join(', ')}`)
      return { contents: [{ uri: uri.href, mimeType: 'text/jsx', text: component.source }] }
    },
  )

  // ---- Prompt ----------------------------------------------------------------

  server.registerPrompt(
    'build_matrix_artifact',
    {
      title: 'Build a Matrix artifact',
      description: 'Fetch a demo dataset and build a single-file React artifact with Matrix components.',
      argsSchema: z.object({
        dataset: z.enum(['invoices', 'metrics', 'projects', 'users']).describe('Which data to show.'),
        goal: z.string().optional().describe('What the artifact should help with, e.g. “chase overdue invoices”.'),
      }),
    },
    ({ dataset, goal }) => {
      const tool = { invoices: 'list_invoices', metrics: 'get_metrics_dashboard', projects: 'list_projects', users: 'list_users' }[dataset]
      return {
        messages: [
          {
            role: 'user' as const,
            content: {
              type: 'text' as const,
              text: [
                `Build a single-file React artifact that shows the Matrix demo ${dataset} data${goal ? ` to help me ${goal}` : ''}.`,
                '',
                `1. Call \`${tool}\` (paginate with \`cursor\` if you need more rows) and embed the results as a constant in the artifact.`,
                `2. Read the \`${KIT_URI}\` resource and follow its rules exactly. Copy the Matrix components you use into the file unchanged.`,
                '3. Use Matrix components for every control. Use the kit’s tokens for layout, and support light and dark mode.',
              ].join('\n'),
            },
          },
        ],
      }
    },
  )

  return server
}
