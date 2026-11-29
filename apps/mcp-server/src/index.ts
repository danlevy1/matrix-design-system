/**
 * Cloudflare Worker entry. `/mcp` is a stateless Streamable HTTP MCP endpoint
 * (both the 2026 per-request protocol and the 2025 stateless fallback). `/` is
 * a short plain-text pointer for people who open the URL in a browser.
 */
import { createMcpHandler } from '@modelcontextprotocol/server'
import { createServer } from './server'

const mcp = createMcpHandler(() => createServer(), {
  onerror: (error) => console.error('[mcp]', error),
})

// Browser-based clients (e.g. the MCP Inspector) call the endpoint cross-origin.
// The data is public and there are no credentials, so any origin is fine.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Expose-Headers': '*',
}

function withCors(response: Response): Response {
  const headers = new Headers(response.headers)
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

export default {
  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    if (pathname === '/mcp') return withCors(await mcp.fetch(request))
    if (pathname === '/') {
      return new Response(
        'Matrix demo data MCP server.\n\nConnect an MCP client to /mcp (Streamable HTTP, no auth).\nDocs: https://danlevy1.github.io/matrix-design-system/mcp/\n',
        { headers: { 'content-type': 'text/plain; charset=utf-8' } },
      )
    }
    return new Response('Not found', { status: 404 })
  },
}
