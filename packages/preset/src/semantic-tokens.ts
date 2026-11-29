import { defineSemanticTokens } from '@pandacss/dev'

/**
 * One value per color scheme. Emits the light value on `:root` and
 * `[data-theme=light]`, and the dark value on `[data-theme=dark]` and, when the
 * OS prefers dark, on a `:root` that isn't forced light. See `conditions` in
 * `index.ts`.
 */
function scheme(light: string, dark: string) {
  const l = `{colors.${light}}`
  const d = `{colors.${dark}}`
  return { value: { base: l, _light: l, _dark: d, _systemDark: d } }
}

/**
 * Purpose-named tokens. Components only reference these.
 *
 * `accent`, `neutral` and `danger` are *tones*: each defines the same set of
 * keys, so a component can swap tone by swapping which group it reads.
 *   solid / solidHover / solidActive / solidFg — filled surfaces
 *   subtle — faint wash (outline hover)
 *   soft / softHover — tinted surfaces (soft variant, ghost hover)
 *   text — readable foreground on the page surface
 *   border — outline border
 *   ring — focus ring
 *
 * Every color has a light and a dark value. In dark mode, solid accent fills are
 * brighter and take dark text, which keeps contrast high on both.
 */
export const semanticTokens = defineSemanticTokens({
  colors: {
    fg: {
      default: scheme('gray.900', 'gray.50'),
      muted: scheme('gray.500', 'gray.400'),
    },
    surface: {
      default: scheme('white', 'gray.950'),
      hover: scheme('gray.50', 'gray.900'),
      active: scheme('gray.100', 'gray.800'),
    },
    border: {
      default: scheme('gray.300', 'gray.700'),
    },
    accent: {
      default: scheme('green.600', 'green.500'),
      hover: scheme('green.700', 'green.400'),
      fg: scheme('white', 'gray.950'),
      text: scheme('green.700', 'green.400'),
      subtle: scheme('green.50', 'green.950'),
      subtleHover: scheme('green.100', 'green.900'),
      ring: scheme('green.400', 'green.500'),
      solid: scheme('green.600', 'green.500'),
      solidHover: scheme('green.700', 'green.400'),
      solidActive: scheme('green.800', 'green.300'),
      solidFg: scheme('white', 'gray.950'),
      soft: scheme('green.100', 'green.900'),
      softHover: scheme('green.200', 'green.800'),
      border: scheme('green.300', 'green.700'),
    },
    neutral: {
      solid: scheme('gray.900', 'gray.50'),
      solidHover: scheme('gray.800', 'gray.200'),
      solidActive: scheme('gray.700', 'gray.300'),
      solidFg: scheme('white', 'gray.950'),
      subtle: scheme('gray.50', 'gray.900'),
      soft: scheme('gray.100', 'gray.800'),
      softHover: scheme('gray.200', 'gray.700'),
      text: scheme('gray.900', 'gray.50'),
      border: scheme('gray.300', 'gray.700'),
      ring: scheme('gray.500', 'gray.400'),
    },
    danger: {
      solid: scheme('red.600', 'red.600'),
      solidHover: scheme('red.700', 'red.500'),
      solidActive: scheme('red.800', 'red.700'),
      solidFg: scheme('white', 'white'),
      subtle: scheme('red.50', 'red.950'),
      soft: scheme('red.100', 'red.900'),
      softHover: scheme('red.200', 'red.800'),
      text: scheme('red.700', 'red.400'),
      border: scheme('red.300', 'red.700'),
      ring: scheme('red.400', 'red.400'),
    },
  },
})
