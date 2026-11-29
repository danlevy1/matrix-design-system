import { defineConfig } from '@pandacss/dev'
import { matrixPreset } from '@matrix/preset'

// The docs site's own styling. Matrix components bring their own CSS
// (@matrix/react/styles.css, or inlined CSS for artifacts).
export default defineConfig({
  preflight: true,
  presets: ['@pandacss/preset-base', matrixPreset],
  include: ['./src/**/*.{ts,tsx,astro,mdx}'],
  outdir: 'styled-system',
  jsxFramework: 'react',
  globalCss: {
    // Native controls and scrollbars follow the active scheme too.
    html: { colorScheme: 'light dark' },
    '[data-theme=light]': { colorScheme: 'light' },
    '[data-theme=dark]': { colorScheme: 'dark' },
    body: { fontFamily: 'body', color: 'fg.default', bg: 'surface.default', lineHeight: '1.6' },
    a: { color: 'accent.text', textDecoration: 'underline', textUnderlineOffset: '2px' },
    'code, pre': { fontFamily: 'mono', fontSize: '0.875em' },
  },
})
