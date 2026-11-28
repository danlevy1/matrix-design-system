import { defineConfig } from '@pandacss/dev'
import { MATRIX_PREFIX, matrixPreset } from '@matrix/preset'

export default defineConfig({
  // A component library must never reset its consumer's page.
  preflight: false,
  prefix: MATRIX_PREFIX,
  presets: ['@pandacss/preset-base', matrixPreset],
  include: ['./src/**/*.{ts,tsx}'],
  exclude: ['./src/**/*.test.tsx'],
  // Variants are chosen at runtime, so ship every recipe variant up front.
  staticCss: {
    recipes: { button: ['*'] },
  },
  outdir: 'styled-system',
  jsxFramework: 'react',
})
