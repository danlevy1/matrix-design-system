import llms from '@matrix/artifacts/llms.txt?raw'
import { withBase } from '../lib/url'

// Links in llms.txt are relative to the kit folder.
const body = llms.replace(/\]\((?!https?:)/g, `](${withBase('/kit/')}`)

export const GET = () => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
