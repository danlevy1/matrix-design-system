import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import { defineConfig } from 'astro/config'

// Served from GitHub Pages as a project site: https://danlevy1.github.io/matrix-design-system/
// Build internal links with `url()` from src/lib/url.ts so they respect `base`.
export default defineConfig({
  site: 'https://danlevy1.github.io',
  base: '/matrix-design-system',
  integrations: [react(), mdx()],
})
