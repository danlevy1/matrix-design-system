import { defineRecipe, type RecipeConfig, type SystemStyleObject } from '@pandacss/dev'

/**
 * The Matrix button.
 *
 * Two orthogonal axes, like Radix Themes and Chakra:
 *   variant — how much emphasis (solid → soft → outline → ghost → link)
 *   tone    — what it means (accent, neutral, danger)
 *
 * Tones only set `--mx-button-*` custom properties; variants only read them.
 * That keeps every variant × tone pair working without compound variants.
 *
 * States are styled from native pseudo-classes *and* attributes, so the CSS
 * works the same whether the component uses `disabled` or `aria-disabled`
 * (focusable-when-disabled, loading) and whether it renders a <button> or,
 * via `asChild`, an <a>.
 */

/** Not disabled in any way: native, ARIA (focusable-when-disabled) or loading. */
const enabled = ':not(:disabled, [aria-disabled=true], [data-loading])'

/**
 * Hover only on devices that really hover, so touch taps don't leave a stuck hover state.
 * `:not(:active)` keeps the (later, media-wrapped) hover rule from masking the pressed state.
 */
function interactive(hover: SystemStyleObject, active: SystemStyleObject = hover): SystemStyleObject {
  return {
    '@media (hover: hover)': { [`&:hover:not(:active)${enabled}`]: hover },
    [`&:active${enabled}`]: active,
  }
}

function tone(name: 'accent' | 'neutral' | 'danger'): SystemStyleObject {
  return {
    '--mx-button-solid': `colors.${name}.solid`,
    '--mx-button-solid-hover': `colors.${name}.solidHover`,
    '--mx-button-solid-active': `colors.${name}.solidActive`,
    '--mx-button-solid-fg': `colors.${name}.solidFg`,
    '--mx-button-subtle': `colors.${name}.subtle`,
    '--mx-button-soft': `colors.${name}.soft`,
    '--mx-button-soft-hover': `colors.${name}.softHover`,
    '--mx-button-text': `colors.${name}.text`,
    '--mx-button-border': `colors.${name}.border`,
    '--mx-button-ring': `colors.${name}.ring`,
  } as SystemStyleObject
}

function size(height: string, px: string, fontSize: string, gap: string, icon: string, radius: string): SystemStyleObject {
  return {
    '--mx-button-height': `sizes.${height}`,
    '--mx-button-icon-size': `sizes.${icon}`,
    h: 'var(--mx-button-height)',
    minW: 'var(--mx-button-height)',
    px,
    gap,
    fontSize,
    borderRadius: radius,
  } as SystemStyleObject
}

export const buttonRecipe: RecipeConfig = defineRecipe({
  className: 'button',
  description: 'The Matrix button',
  base: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    verticalAlign: 'middle',
    fontFamily: 'body',
    fontWeight: 'semibold',
    lineHeight: 'none',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    touchAction: 'manipulation',
    WebkitTapHighlightColor: 'transparent',
    outline: 'none',
    transitionProperty: 'background-color, border-color, color, opacity, text-decoration-color',
    transitionDuration: 'fast',
    transitionTimingFunction: 'standard',

    // Lucide (or any) SVG icons follow the size variant. CSS beats the
    // width/height attributes Lucide sets, so no `size` prop is needed.
    '& svg': {
      flexShrink: 0,
      width: 'var(--mx-button-icon-size)',
      height: 'var(--mx-button-icon-size)',
      pointerEvents: 'none',
    },

    '&:focus-visible': {
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: 'var(--mx-button-ring)',
      outlineOffset: '2px',
    },

    '&:disabled, &[aria-disabled=true]:not([data-loading])': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },

    // Loading: keep the label in the DOM (accessible name, stable width) but invisible,
    // and centre the spinner over it.
    '&[data-loading]': { cursor: 'progress' },
    '& [data-slot=content]': {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'inherit',
    },
    '&[data-loading] > [data-slot=content]': { opacity: 0 },
    '& [data-slot=spinner]': {
      display: 'inline-flex',
      animation: 'mx-spin token(durations.spin) linear infinite',
    },
    '& > [data-slot=spinner][data-placement=center]': {
      position: 'absolute',
      inset: 0,
      margin: 'auto',
      width: 'var(--mx-button-icon-size)',
      height: 'var(--mx-button-icon-size)',
    },
  },
  variants: {
    variant: {
      solid: {
        bg: 'var(--mx-button-solid)',
        color: 'var(--mx-button-solid-fg)',
        ...interactive({ bg: 'var(--mx-button-solid-hover)' }, { bg: 'var(--mx-button-solid-active)' }),
      },
      soft: {
        bg: 'var(--mx-button-soft)',
        color: 'var(--mx-button-text)',
        ...interactive({ bg: 'var(--mx-button-soft-hover)' }),
      },
      outline: {
        bg: 'surface.default',
        color: 'var(--mx-button-text)',
        borderColor: 'var(--mx-button-border)',
        ...interactive({ bg: 'var(--mx-button-subtle)' }, { bg: 'var(--mx-button-soft)' }),
      },
      ghost: {
        bg: 'transparent',
        color: 'var(--mx-button-text)',
        ...interactive({ bg: 'var(--mx-button-soft)' }, { bg: 'var(--mx-button-soft-hover)' }),
      },
      link: {
        bg: 'transparent',
        color: 'var(--mx-button-text)',
        textDecorationLine: 'underline',
        textDecorationColor: 'transparent',
        textUnderlineOffset: '0.2em',
        ...interactive({ textDecorationColor: 'currentColor' }),
      },
    },
    tone: {
      accent: tone('accent'),
      neutral: tone('neutral'),
      danger: tone('danger'),
    },
    size: {
      xs: size('7', '2.5', 'xs', '1', '3.5', 'sm'),
      sm: size('8', '3', 'sm', '1.5', '4', 'md'),
      md: size('10', '4', 'sm', '2', '4', 'md'),
      lg: size('12', '5', 'md', '2', '5', 'lg'),
    },
    iconOnly: {
      true: { px: '0', w: 'var(--mx-button-height)' },
      false: {},
    },
    fullWidth: {
      true: { w: '100%' },
      false: {},
    },
  },
  compoundVariants: [
    // Links sit in running text: no box, no padding.
    {
      variant: 'link',
      css: { h: 'auto', minW: 'auto', px: '0', borderWidth: '0', borderRadius: 'sm' },
    },
  ],
  defaultVariants: {
    variant: 'solid',
    tone: 'accent',
    size: 'md',
    iconOnly: false,
    fullWidth: false,
  },
})

export const buttonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost', 'link'],
  tone: ['accent', 'neutral', 'danger'],
  size: ['xs', 'sm', 'md', 'lg'],
} as const

export type ButtonVariant = (typeof buttonVariants.variant)[number]
export type ButtonTone = (typeof buttonVariants.tone)[number]
export type ButtonSize = (typeof buttonVariants.size)[number]
