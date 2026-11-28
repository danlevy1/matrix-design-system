/** Prefix a root-relative path with the site's base (e.g. `/matrix-design-system` on GitHub Pages). */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return path === '/' ? `${base}/` : `${base}${path}`
}
