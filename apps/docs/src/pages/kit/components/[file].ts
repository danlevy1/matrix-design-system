import type { APIRoute, GetStaticPaths } from 'astro'

const files = import.meta.glob('../../../../node_modules/@matrix/artifacts/dist/components/*.jsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export const getStaticPaths = (() =>
  Object.entries(files).map(([path, source]) => ({
    params: { file: path.split('/').pop()! },
    props: { source },
  }))) satisfies GetStaticPaths

export const GET: APIRoute = ({ props }) =>
  new Response(props.source as string, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } })
