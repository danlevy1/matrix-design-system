import { defineTokens } from '@pandacss/dev'

/**
 * Raw design tokens. Components should prefer the semantic tokens in
 * `semantic-tokens.ts`; these exist so semantic tokens have something to point at.
 */
export const tokens = defineTokens({
  colors: {
    white: { value: '#ffffff' },
    transparent: { value: 'transparent' },
    gray: {
      50: { value: '#f7f8f8' },
      100: { value: '#eef0f0' },
      200: { value: '#dde1e1' },
      300: { value: '#c3c9c9' },
      500: { value: '#6b7575' },
      700: { value: '#3a4242' },
      900: { value: '#151a1a' },
    },
    green: {
      50: { value: '#ebfbf1' },
      100: { value: '#d0f5df' },
      400: { value: '#3ccf7d' },
      500: { value: '#16b364' },
      600: { value: '#0e9150' },
      700: { value: '#0c7242' },
    },
  },
  fonts: {
    body: {
      value:
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    mono: { value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
  },
  fontSizes: {
    sm: { value: '0.875rem' },
    md: { value: '1rem' },
    lg: { value: '1.125rem' },
  },
  fontWeights: {
    medium: { value: '500' },
    semibold: { value: '600' },
  },
  lineHeights: {
    none: { value: '1' },
  },
  radii: {
    sm: { value: '0.25rem' },
    md: { value: '0.5rem' },
    lg: { value: '0.75rem' },
  },
  spacing: {
    1: { value: '0.25rem' },
    1.5: { value: '0.375rem' },
    2: { value: '0.5rem' },
    3: { value: '0.75rem' },
    4: { value: '1rem' },
    5: { value: '1.25rem' },
    6: { value: '1.5rem' },
    8: { value: '2rem' },
    10: { value: '2.5rem' },
  },
  sizes: {
    8: { value: '2rem' },
    10: { value: '2.5rem' },
    12: { value: '3rem' },
  },
  durations: {
    fast: { value: '120ms' },
  },
})
