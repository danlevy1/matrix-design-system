import llms from '@matrix/artifacts/llms.txt?raw'

// Links in llms.txt are relative to the kit folder.
const body = llms.replace(/\]\((?!https?:)/g, '](/kit/')

export const GET = () => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
