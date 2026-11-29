import { Client } from '@modelcontextprotocol/client'
import { InMemoryTransport } from '@modelcontextprotocol/server'
import { invoices } from '../src/data/repo'
import worker from '../src/index'
import { WIDGET_URIS, createServer } from '../src/server'
import { invoicePageSchema, metricsDashboardSchema, projectDetailSchema, updateInvoiceStatusSchema } from '../src/data/schema'

async function connect() {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  const server = createServer()
  const client = new Client({ name: 'test', version: '1.0.0' })
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)])
  return client
}

let client: Client
beforeAll(async () => {
  client = await connect()
})

describe('tools', () => {
  it('lists every tool, with widgets on the three view tools', async () => {
    const { tools } = await client.listTools()
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]))
    expect(Object.keys(byName).sort()).toEqual(
      ['get_metrics_dashboard', 'get_project', 'list_invoices', 'list_projects', 'list_users', 'update_invoice_status'].sort(),
    )
    expect((byName.list_invoices!._meta as any).ui.resourceUri).toBe(WIDGET_URIS.invoices)
    expect((byName.get_metrics_dashboard!._meta as any).ui.resourceUri).toBe(WIDGET_URIS.dashboard)
    expect((byName.get_project!._meta as any).ui.resourceUri).toBe(WIDGET_URIS.project)
    expect(byName.list_users!._meta?.ui).toBeUndefined()
  })

  it('return schema-valid structuredContent plus a text summary', async () => {
    const inv = await client.callTool({ name: 'list_invoices', arguments: { status: 'overdue', limit: 3 } })
    expect(invoicePageSchema.parse(inv.structuredContent).items).toHaveLength(3)
    expect((inv.content as any[])[0].text).toMatch(/overdue invoice/)

    const dash = await client.callTool({ name: 'get_metrics_dashboard', arguments: { range: '7d' } })
    expect(metricsDashboardSchema.parse(dash.structuredContent).series).toHaveLength(7)

    const proj = await client.callTool({ name: 'get_project', arguments: { projectId: 'prj_003' } })
    expect(projectDetailSchema.parse(proj.structuredContent).project.id).toBe('prj_003')
  })

  it('reports unknown ids as tool errors', async () => {
    const res = await client.callTool({ name: 'get_project', arguments: { projectId: 'prj_999' } })
    expect(res.isError).toBe(true)
  })

  it('marks an overdue invoice paid without persisting it', async () => {
    const page = invoicePageSchema.parse((await client.callTool({ name: 'list_invoices', arguments: { status: 'overdue', limit: 1 } })).structuredContent)
    const id = page.items[0]!.id
    const res = await client.callTool({ name: 'update_invoice_status', arguments: { id, status: 'paid' } })
    expect(updateInvoiceStatusSchema.parse(res.structuredContent).invoice.status).toBe('paid')
    const again = invoicePageSchema.parse((await client.callTool({ name: 'list_invoices', arguments: { status: 'overdue', limit: 1 } })).structuredContent)
    expect(again.items[0]!.id).toBe(id)

    const paid = invoices.find((i) => i.status === 'paid')!
    const paidTwice = await client.callTool({ name: 'update_invoice_status', arguments: { id: paid.id, status: 'paid' } })
    expect(paidTwice.isError).toBe(true)
  })
})

describe('resources', () => {
  it('serves each widget as an MCP Apps HTML resource', async () => {
    for (const uri of Object.values(WIDGET_URIS)) {
      const { contents } = await client.readResource({ uri })
      expect(contents[0]!.mimeType).toBe('text/html;profile=mcp-app')
      expect((contents[0] as { text: string }).text).toMatch(/^<!doctype html>/i)
    }
  })

  it('serves the Matrix kit, manifest and component sources', async () => {
    const kit = await client.readResource({ uri: 'matrix://kit/matrix-kit.md' })
    expect((kit.contents[0] as { text: string }).text).toContain('Button')

    const { resourceTemplates } = await client.listResourceTemplates()
    expect(resourceTemplates.map((t) => t.uriTemplate)).toContain('matrix://components/{name}')

    const { resources } = await client.listResources()
    const componentUris = resources.map((r) => r.uri).filter((u) => u.startsWith('matrix://components/'))
    expect(componentUris).toContain('matrix://components/Button')
    const button = await client.readResource({ uri: 'matrix://components/Button' })
    expect((button.contents[0] as { text: string }).text).toContain("from 'react'")
  })
})

describe('prompt', () => {
  it('points the model at the right tool and the kit', async () => {
    const { messages } = await client.getPrompt({ name: 'build_matrix_artifact', arguments: { dataset: 'metrics' } })
    const text = (messages[0]!.content as { text: string }).text
    expect(text).toContain('get_metrics_dashboard')
    expect(text).toContain('matrix://kit/matrix-kit.md')
  })
})

describe('Worker fetch', () => {
  const post = (body: unknown) =>
    worker.fetch(
      new Request('http://x/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18' },
        body: JSON.stringify(body),
      }),
    )

  it('answers a 2025-era initialize on /mcp with CORS headers', async () => {
    const res = await post({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } },
    })
    expect(res.status).toBe(200)
    expect(res.headers.get('access-control-allow-origin')).toBe('*')
    expect(await res.text()).toContain('matrix-demo-data')
  })

  it('404s other paths', async () => {
    expect((await worker.fetch(new Request('http://x/nope'))).status).toBe(404)
  })
})
