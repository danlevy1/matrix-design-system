import { defineSemanticTokens } from '@pandacss/dev'

/** Purpose-named tokens. Components only reference these. */
export const semanticTokens = defineSemanticTokens({
  colors: {
    fg: {
      default: { value: '{colors.gray.900}' },
      muted: { value: '{colors.gray.500}' },
    },
    surface: {
      default: { value: '{colors.white}' },
      hover: { value: '{colors.gray.50}' },
      active: { value: '{colors.gray.100}' },
    },
    border: {
      default: { value: '{colors.gray.300}' },
    },
    accent: {
      default: { value: '{colors.green.600}' },
      hover: { value: '{colors.green.700}' },
      fg: { value: '{colors.white}' },
      text: { value: '{colors.green.700}' },
      subtle: { value: '{colors.green.50}' },
      subtleHover: { value: '{colors.green.100}' },
      ring: { value: '{colors.green.400}' },
    },
  },
})
