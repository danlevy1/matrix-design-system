import { definePreset, type Preset } from '@pandacss/dev'
import { buttonRecipe } from './recipes/button'
import { semanticTokens } from './semantic-tokens'
import { tokens } from './tokens'

export { buttonRecipe, buttonVariants } from './recipes/button'
export type { ButtonSize, ButtonTone, ButtonVariant } from './recipes/button'
export { semanticTokens } from './semantic-tokens'
export { tokens } from './tokens'

/** CSS class/variable prefix shared by every Matrix library. */
export const MATRIX_PREFIX = 'mx'

/**
 * Color scheme selectors. With no `data-theme` anywhere, Matrix follows the OS.
 * `data-theme="light"` or `"dark"` on `<html>` forces a scheme for the page; on
 * any other element it forces one for that subtree (they nest).
 */
export const THEME_ATTRIBUTE = 'data-theme'
export const conditions = {
  light: '[data-theme=light] &',
  dark: '[data-theme=dark] &',
  systemDark: { '@media (prefers-color-scheme: dark)': { ':root:not([data-theme=light]) &': '@slot' } },
} as const

export const matrixPreset: Preset = definePreset({
  name: '@matrix/preset',
  conditions: { extend: conditions },
  theme: {
    extend: {
      breakpoints: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
      tokens,
      semanticTokens,
      keyframes: {
        'mx-spin': { to: { transform: 'rotate(360deg)' } },
      },
      recipes: {
        button: buttonRecipe,
      },
    },
  },
})

export default matrixPreset
