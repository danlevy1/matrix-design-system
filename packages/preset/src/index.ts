import { definePreset } from '@pandacss/dev'
import { buttonRecipe } from './recipes/button'
import { semanticTokens } from './semantic-tokens'
import { tokens } from './tokens'

export { buttonRecipe, buttonVariants } from './recipes/button'
export type { ButtonSize, ButtonVariant } from './recipes/button'
export { semanticTokens } from './semantic-tokens'
export { tokens } from './tokens'

/** CSS class/variable prefix shared by every Matrix library. */
export const MATRIX_PREFIX = 'mx'

export const matrixPreset = definePreset({
  name: '@matrix/preset',
  theme: {
    extend: {
      breakpoints: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
      tokens,
      semanticTokens,
      recipes: {
        button: buttonRecipe,
      },
    },
  },
})

export default matrixPreset
