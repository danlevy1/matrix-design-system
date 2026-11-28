import { defineSemanticTokens } from '@pandacss/dev'

/**
 * Purpose-named tokens. Components only reference these.
 *
 * `accent`, `neutral` and `danger` are *tones*: each defines the same set of
 * keys, so a component can swap tone by swapping which group it reads.
 *   solid / solidHover / solidActive / solidFg — filled surfaces
 *   subtle — faint wash (outline hover)
 *   soft / softHover — tinted surfaces (soft variant, ghost hover)
 *   text — readable foreground on light surfaces
 *   border — outline border
 *   ring — focus ring
 */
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
      solid: { value: '{colors.green.600}' },
      solidHover: { value: '{colors.green.700}' },
      solidActive: { value: '{colors.green.800}' },
      solidFg: { value: '{colors.white}' },
      soft: { value: '{colors.green.100}' },
      softHover: { value: '{colors.green.200}' },
      border: { value: '{colors.green.300}' },
    },
    neutral: {
      solid: { value: '{colors.gray.900}' },
      solidHover: { value: '{colors.gray.800}' },
      solidActive: { value: '{colors.gray.700}' },
      solidFg: { value: '{colors.white}' },
      subtle: { value: '{colors.gray.50}' },
      soft: { value: '{colors.gray.100}' },
      softHover: { value: '{colors.gray.200}' },
      text: { value: '{colors.gray.900}' },
      border: { value: '{colors.gray.300}' },
      ring: { value: '{colors.gray.500}' },
    },
    danger: {
      solid: { value: '{colors.red.600}' },
      solidHover: { value: '{colors.red.700}' },
      solidActive: { value: '{colors.red.800}' },
      solidFg: { value: '{colors.white}' },
      subtle: { value: '{colors.red.50}' },
      soft: { value: '{colors.red.100}' },
      softHover: { value: '{colors.red.200}' },
      text: { value: '{colors.red.700}' },
      border: { value: '{colors.red.300}' },
      ring: { value: '{colors.red.400}' },
    },
  },
})
