/**
 * Dev-only MCP Apps host. Connects to the local Worker over real MCP, renders
 * a tool's `ui://` widget in a sandboxed iframe through AppBridge, and logs
 * what the widget asks of the host. Run `pnpm dev` and `pnpm dev:widgets`,
 * then open http://localhost:5180/host/.
 */
import { AppBridge, PostMessageTransport, getToolUiResourceUri } from '@modelcontextprotocol/ext-apps/app-bridge'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const log = (msg: string) => ($('log').textContent = `${new Date().toLocaleTimeString()}  ${msg}\n` + $('log').textContent)
const theme = () => $<HTMLSelectElement>('theme').value as 'light' | 'dark'

const client = new Client({ name: 'matrix-test-host', version: '0.1.0' })
await client.connect(new StreamableHTTPClientTransport(new URL('http://localhost:8787/mcp')))
const { tools } = await client.listTools()
$('status').textContent = 'connected'

let bridge: AppBridge | null = null

async function show(toolName: string, args: Record<string, unknown> = {}) {
  const tool = tools.find((t) => t.name === toolName)!
  const uri = getToolUiResourceUri(tool)!
  const html = (await client.readResource({ uri })).contents[0] as { text: string }
  const iframe = $<HTMLIFrameElement>('view')
  await bridge?.close()

  iframe.setAttribute('sandbox', 'allow-scripts')
  iframe.srcdoc = html.text
  await new Promise((r) => (iframe.onload = r))

  bridge = new AppBridge(client, { name: 'matrix-test-host', version: '0.1.0' }, { serverTools: {}, openLinks: {}, logging: {}, message: { text: {} } }, {
    hostContext: { theme: theme(), displayMode: 'inline' },
  })
  bridge.onmessage = async (params) => {
    log(`ui/message: ${JSON.stringify(params.content)}`)
    return {}
  }
  bridge.oninitialized = async () => {
    log(`${toolName}: view initialized, calling tool`)
    const result = await client.callTool({ name: toolName, arguments: args })
    await bridge!.sendToolInput({ arguments: args })
    await bridge!.sendToolResult(result as never)
  }
  await bridge.connect(new PostMessageTransport(iframe.contentWindow!, iframe.contentWindow!))
}

for (const t of tools.filter((t) => getToolUiResourceUri(t))) {
  const b = document.createElement('button')
  b.textContent = t.name
  b.onclick = () => show(t.name, t.name === 'get_project' ? { projectId: 'prj_002' } : {})
  $('tools').append(b, ' ')
}
$<HTMLSelectElement>('theme').onchange = () => {
  document.body.style.background = theme() === 'dark' ? '#0c1010' : '#f4f5f5'
  bridge?.sendHostContextChange({ theme: theme() })
}
await show('list_invoices')
