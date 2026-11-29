/**
 * Dev-only stand-in for the MCP host: answers tool calls from the local
 * dataset, so `pnpm dev:widgets` renders every widget without a host.
 * Imported dynamically under `import.meta.env.DEV`, so production builds
 * never include the dataset.
 */
import {
  getInvoice,
  getMetricsDashboard,
  getProject,
  listInvoices,
  listProjects,
  listUsers,
  AS_OF,
} from '../../src/data/repo'

type Args = Record<string, any>

export const devTools: Record<string, (args: Args) => unknown> = {
  list_invoices: (a) => listInvoices(a),
  get_metrics_dashboard: (a) => getMetricsDashboard(a.range),
  get_project: (a) => getProject(a.projectId),
  list_users: (a) => listUsers(a),
  list_projects: (a) => listProjects(a),
  update_invoice_status: (a) => {
    const invoice = getInvoice(a.id)!
    return { invoice: { ...invoice, status: a.status, ...(a.status === 'paid' ? { paidAt: AS_OF } : {}) }, note: 'dev' }
  },
}
