import { defineRecipe } from '@pandacss/dev'

export const buttonRecipe = defineRecipe({
  className: 'button',
  description: 'The Matrix button',
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    fontFamily: 'body',
    fontWeight: 'semibold',
    lineHeight: 'none',
    borderRadius: 'md',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    transitionProperty: 'background-color, border-color, color',
    transitionDuration: 'fast',
    '&:focus-visible': {
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: 'accent.ring',
      outlineOffset: '2px',
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },
  variants: {
    variant: {
      primary: {
        bg: 'accent.default',
        color: 'accent.fg',
        '&:hover:not(:disabled)': { bg: 'accent.hover' },
      },
      secondary: {
        bg: 'surface.default',
        color: 'fg.default',
        borderColor: 'border.default',
        '&:hover:not(:disabled)': { bg: 'surface.hover' },
        '&:active:not(:disabled)': { bg: 'surface.active' },
      },
      ghost: {
        bg: 'transparent',
        color: 'accent.text',
        '&:hover:not(:disabled)': { bg: 'accent.subtle' },
        '&:active:not(:disabled)': { bg: 'accent.subtleHover' },
      },
    },
    size: {
      sm: { h: '8', px: '3', fontSize: 'sm' },
      md: { h: '10', px: '4', fontSize: 'md' },
      lg: { h: '12', px: '6', fontSize: 'lg' },
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
})

export const buttonVariants = {
  variant: ['primary', 'secondary', 'ghost'],
  size: ['sm', 'md', 'lg'],
} as const

export type ButtonVariant = (typeof buttonVariants.variant)[number]
export type ButtonSize = (typeof buttonVariants.size)[number]
