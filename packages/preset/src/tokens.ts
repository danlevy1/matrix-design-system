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
      400: { value: '#9aa3a3' },
      500: { value: '#6b7575' },
      600: { value: '#525b5b' },
      700: { value: '#3a4242' },
      800: { value: '#262d2d' },
      900: { value: '#151a1a' },
      950: { value: '#0c1010' },
    },
    green: {
      50: { value: '#ebfbf1' },
      100: { value: '#d0f5df' },
      200: { value: '#a6ebc3' },
      300: { value: '#6fdc9f' },
      400: { value: '#3ccf7d' },
      500: { value: '#16b364' },
      600: { value: '#0e9150' },
      700: { value: '#0c7242' },
      800: { value: '#0b5a36' },
      900: { value: '#0a3f27' },
      950: { value: '#05231a' },
    },
    red: {
      50: { value: '#fef2f2' },
      100: { value: '#fee2e2' },
      200: { value: '#fecaca' },
      300: { value: '#fca5a5' },
      400: { value: '#f87171' },
      500: { value: '#ef4444' },
      600: { value: '#dc2626' },
      700: { value: '#b91c1c' },
      800: { value: '#991b1b' },
      900: { value: '#5c1616' },
      950: { value: '#2e0c0c' },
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
    xs: { value: '0.75rem' },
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
    0.5: { value: '0.125rem' },
    1: { value: '0.25rem' },
    1.5: { value: '0.375rem' },
    2: { value: '0.5rem' },
    2.5: { value: '0.625rem' },
    3: { value: '0.75rem' },
    3.5: { value: '0.875rem' },
    4: { value: '1rem' },
    5: { value: '1.25rem' },
    6: { value: '1.5rem' },
    8: { value: '2rem' },
    10: { value: '2.5rem' },
  },
  sizes: {
    3.5: { value: '0.875rem' },
    4: { value: '1rem' },
    4.5: { value: '1.125rem' },
    5: { value: '1.25rem' },
    7: { value: '1.75rem' },
    8: { value: '2rem' },
    10: { value: '2.5rem' },
    12: { value: '3rem' },
  },
  durations: {
    fast: { value: '120ms' },
    spin: { value: '700ms' },
  },
  easings: {
    standard: { value: 'cubic-bezier(0.2, 0, 0, 1)' },
  },
})
