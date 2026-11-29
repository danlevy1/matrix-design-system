import { defineConfig } from '@pandacss/dev'
import { matrixPreset } from '@matrix/preset'

// Widget layout styling. Each widget owns its iframe, so it gets a reset.
// Buttons come from @matrix/react (its own styles.css).
export default defineConfig({
  preflight: true,
  presets: ['@pandacss/preset-base', matrixPreset],
  include: ['./widgets/**/*.{ts,tsx}'],
  exclude: ['./widgets/**/*.test.tsx'],
  outdir: 'styled-system',
  jsxFramework: 'react',
  globalCss: {
    html: { colorScheme: 'light dark' },
    '[data-theme=light]': { colorScheme: 'light' },
    '[data-theme=dark]': { colorScheme: 'dark' },
    body: { fontFamily: 'body', fontSize: 'sm', color: 'fg.default', bg: 'surface.default', lineHeight: '1.5' },
  },
})
