import { defineConfig } from '@pandacss/dev'
import { MATRIX_PREFIX, matrixPreset } from '@matrix/preset'

/**
 * Same preset and prefix as @matrix/react, so the CSS is identical.
 * Nothing is extracted from source: every recipe variant is emitted statically,
 * then scripts/build.ts inlines it into each single-file artifact component.
 */
export default defineConfig({
  preflight: false,
  prefix: MATRIX_PREFIX,
  presets: ['@pandacss/preset-base', matrixPreset],
  include: [],
  staticCss: {
    recipes: { button: ['*'] },
  },
  outdir: '.generated/styled-system',
})
