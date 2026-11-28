import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useMemo,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { LoaderCircle } from 'lucide-react'
import type { ButtonSize, ButtonTone, ButtonVariant } from '@matrix/preset'
import { cx } from '../../styled-system/css'
import { button } from '../../styled-system/recipes'
import { composeRefs, getElementRef, mergeProps } from '../utils/slot'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Emphasis: `solid` (highest) → `soft` → `outline` → `ghost` → `link` (lowest). @default 'solid' */
  variant?: ButtonVariant
  /** Meaning: `accent` (brand), `neutral` (everyday), `danger` (destructive). @default 'accent' */
  tone?: ButtonTone
  /** Height, padding, font and icon size. @default 'md' */
  size?: ButtonSize
  /** Square button holding only an icon. Requires `aria-label` (or `aria-labelledby`). @default false */
  iconOnly?: boolean
  /** Stretch to the container's width. @default false */
  fullWidth?: boolean
  /** Icon before the label, e.g. `<Plus />` from `lucide-react`. Sized by `size`. */
  startIcon?: ReactNode
  /** Icon after the label, e.g. `<ArrowRight />` from `lucide-react`. Sized by `size`. */
  endIcon?: ReactNode
  /**
   * Show a spinner and ignore presses. The button keeps its width, its accessible
   * name and its focus, and sets `aria-busy`. @default false
   */
  loading?: boolean
  /** Replace the label while loading. Without it the label is hidden behind a centred spinner. */
  loadingText?: ReactNode
  /** Where the spinner goes when `loadingText` is set. @default 'start' */
  spinnerPlacement?: 'start' | 'end'
  /** Custom spinner. @default <LoaderCircle /> from lucide-react */
  spinner?: ReactNode
  /**
   * Keep a disabled button in the tab order (uses `aria-disabled` instead of `disabled`),
   * so it can still show a tooltip or be discovered by screen-reader users. @default false
   */
  focusableWhenDisabled?: boolean
  /**
   * Render the single child element (e.g. `<a>` or a router `<Link>`) with button styles
   * and behaviour instead of a `<button>`. @default false
   */
  asChild?: boolean
}

/** Handlers that must not fire while the button is disabled or loading. */
const BLOCKED_HANDLERS = ['onClick', 'onPointerDown', 'onPointerUp', 'onMouseDown', 'onMouseUp', 'onDoubleClick'] as const

const DEFAULT_SPINNER = <LoaderCircle aria-hidden="true" focusable="false" />

const isDev = typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production'

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'solid',
    tone = 'accent',
    size = 'md',
    iconOnly = false,
    fullWidth = false,
    startIcon,
    endIcon,
    loading = false,
    loadingText,
    spinnerPlacement = 'start',
    spinner = DEFAULT_SPINNER,
    focusableWhenDisabled = false,
    asChild = false,
    disabled = false,
    type,
    className,
    children,
    ...rest
  },
  ref,
) {
  const blocked = disabled || loading
  // Native `disabled` removes the button from the tab order and drops focus, so use it
  // only when that's what we want: not while loading, not when asked to stay focusable,
  // and never on a non-<button> child where it does nothing.
  const nativeDisabled = disabled && !loading && !focusableWhenDisabled && !asChild

  let child: ReactElement<Record<string, unknown>> | null = null
  if (asChild) {
    const only = Children.only(children)
    if (!isValidElement<Record<string, unknown>>(only)) {
      throw new Error('Button: `asChild` expects a single React element child.')
    }
    child = only
  }
  const childRef = child ? getElementRef(child) : undefined
  const composedRef = useMemo(() => composeRefs(ref, childRef as never), [ref, childRef])
  const label: ReactNode = child ? (child.props.children as ReactNode) : children

  if (isDev && iconOnly && !rest['aria-label'] && !rest['aria-labelledby'] && !rest.title) {
    console.warn('Button: `iconOnly` buttons need an `aria-label` (or `aria-labelledby`) to have an accessible name.')
  }

  const spinnerEl = (placement: 'start' | 'end' | 'center') => (
    <span data-slot="spinner" data-placement={placement} aria-hidden="true">
      {spinner}
    </span>
  )

  let content: ReactNode
  if (loading && loadingText != null) {
    content = (
      <>
        {spinnerPlacement === 'start' && spinnerEl('start')}
        {loadingText}
        {spinnerPlacement === 'end' && spinnerEl('end')}
      </>
    )
  } else if (loading) {
    content = (
      <>
        <span data-slot="content">
          {startIcon}
          {label}
          {endIcon}
        </span>
        {spinnerEl('center')}
      </>
    )
  } else {
    content = (
      <>
        {startIcon}
        {label}
        {endIcon}
      </>
    )
  }

  const ownProps: Record<string, unknown> = {
    ...rest,
    className: cx(button({ variant, tone, size, iconOnly, fullWidth }), className),
    'data-slot': 'button',
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-disabled': disabled ? '' : undefined,
    'data-loading': loading ? '' : undefined,
    'aria-busy': loading || undefined,
    'aria-disabled': blocked && !nativeDisabled ? true : rest['aria-disabled'],
    disabled: asChild ? undefined : nativeDisabled,
    type: asChild ? type : (type ?? 'button'),
  }

  const props: Record<string, unknown> = child ? mergeProps(ownProps, child.props) : ownProps

  if (blocked) {
    // Disabled-but-focusable and loading buttons stay in the tab order, so swallow presses
    // ourselves. preventDefault() also stops form submission and link navigation.
    for (const key of BLOCKED_HANDLERS) {
      props[key] = (event: SyntheticEvent) => {
        if (key === 'onClick') event.preventDefault()
        event.stopPropagation()
      }
    }
    // A disabled link isn't focusable unless asked to be.
    if (asChild && disabled && !focusableWhenDisabled) props.tabIndex = -1
  }

  if (child) {
    props.ref = composedRef
    return cloneElement(child, props, content)
  }

  return (
    <button ref={ref} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  )
})
