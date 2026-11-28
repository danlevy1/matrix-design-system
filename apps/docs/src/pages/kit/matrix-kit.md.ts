import kit from '@matrix/artifacts/matrix-kit.md?raw'

export const GET = () => new Response(kit, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
