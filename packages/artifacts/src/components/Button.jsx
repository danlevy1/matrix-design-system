import React from 'react'

/* Matrix Design System · Button
 * Self-contained: needs only React. Paste the whole file into an artifact,
 * or copy MATRIX_BUTTON_CSS, useMatrixButtonStyles, MatrixSpinner and Button into your own component.
 * Icons: pass Lucide icons (`import { Plus } from 'lucide-react'` where the host allows it)
 * or any inline <svg>; the button sizes them for you.
 */

const MATRIX_BUTTON_CSS = `__MATRIX_CSS__`

const STYLE_ID = 'mx-button-styles'

function useMatrixButtonStyles() {
  React.useInsertionEffect(() => {
    if (document.getElementById(STYLE_ID)) return
    const el = document.createElement('style')
    el.id = STYLE_ID
    el.textContent = MATRIX_BUTTON_CSS
    document.head.appendChild(el)
  }, [])
}

/** Lucide `loader-circle` (ISC licence), inlined so this file needs only React. */
function MatrixSpinner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

const BLOCKED = ['onClick', 'onPointerDown', 'onPointerUp', 'onMouseDown', 'onMouseUp', 'onDoubleClick']

function block(event) {
  if (event.type === 'click') event.preventDefault()
  event.stopPropagation()
}

/**
 * @typedef {object} MatrixButtonProps
 * @property {'solid' | 'soft' | 'outline' | 'ghost' | 'link'} [variant='solid'] Emphasis, highest to lowest.
 * @property {'accent' | 'neutral' | 'danger'} [tone='accent'] Meaning.
 * @property {'xs' | 'sm' | 'md' | 'lg'} [size='md']
 * @property {boolean} [iconOnly=false] Square, icon-only. Needs `aria-label`.
 * @property {boolean} [fullWidth=false]
 * @property {React.ReactNode} [startIcon]
 * @property {React.ReactNode} [endIcon]
 * @property {boolean} [loading=false] Spinner, ignores presses, keeps width and focus.
 * @property {React.ReactNode} [loadingText] Replaces the label while loading.
 * @property {'start' | 'end'} [spinnerPlacement='start'] Spinner side when `loadingText` is set.
 * @property {React.ReactNode} [spinner]
 * @property {boolean} [focusableWhenDisabled=false] Disabled via `aria-disabled`, still focusable.
 * @property {boolean} [asChild=false] Style the single child element (e.g. an `<a>`) instead of rendering a `<button>`.
 */

/** @param {MatrixButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>} props */
export function Button({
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
  spinner = <MatrixSpinner />,
  focusableWhenDisabled = false,
  asChild = false,
  disabled = false,
  type,
  className,
  children,
  ...rest
}) {
  useMatrixButtonStyles()
  const blocked = disabled || loading
  const nativeDisabled = disabled && !loading && !focusableWhenDisabled && !asChild
  const child = asChild ? React.Children.only(children) : null
  const label = child ? child.props.children : children

  const spinnerEl = (placement) => (
    <span data-slot="spinner" data-placement={placement} aria-hidden="true">
      {spinner}
    </span>
  )

  let content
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

  const classes = [
    'mx-button',
    `mx-button--variant_${variant}`,
    `mx-button--tone_${tone}`,
    `mx-button--size_${size}`,
    iconOnly && 'mx-button--iconOnly_true',
    fullWidth && 'mx-button--fullWidth_true',
    variant === 'link' && 'mx-button--compound__variant_link',
    className,
    child && child.props.className,
  ]
    .filter(Boolean)
    .join(' ')

  const props = {
    ...rest,
    ...(child ? child.props : null),
    className: classes,
    'data-slot': 'button',
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-disabled': disabled ? '' : undefined,
    'data-loading': loading ? '' : undefined,
    'aria-busy': loading || undefined,
    'aria-disabled': blocked && !nativeDisabled ? true : rest['aria-disabled'],
  }

  if (child) {
    // Run the child's handler first, then ours, like Radix Slot.
    for (const key of Object.keys(rest)) {
      const theirs = child.props[key]
      const ours = rest[key]
      if (/^on[A-Z]/.test(key) && typeof ours === 'function' && typeof theirs === 'function') {
        props[key] = (e) => {
          theirs(e)
          if (!e.defaultPrevented) ours(e)
        }
      }
    }
    if (type !== undefined) props.type = type
  } else {
    props.type = type ?? 'button'
    props.disabled = nativeDisabled
  }

  if (blocked) {
    for (const key of BLOCKED) props[key] = block
    if (child && disabled && !focusableWhenDisabled) props.tabIndex = -1
  }

  if (child) return React.cloneElement(child, props, content)
  return <button {...props}>{content}</button>
}

/* ---- Preview (default export) ---- */

const icon = (paths) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    )
  }
// Lucide `plus`, `arrow-right` and `trash-2` (ISC licence).
const Plus = icon(['M5 12h14', 'M12 5v14'])
const ArrowRight = icon(['M5 12h14', 'm12 5 7 7-7 7'])
const Trash = icon(['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', 'M10 11v6', 'M14 11v6'])

export default function ButtonPreview() {
  const variants = ['solid', 'soft', 'outline', 'ghost', 'link']
  const tones = ['accent', 'neutral', 'danger']
  const row = { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }
  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        padding: 24,
        minHeight: '100vh',
        boxSizing: 'border-box',
        fontFamily: 'system-ui, sans-serif',
        background: 'var(--mx-colors-surface-default)',
        color: 'var(--mx-colors-fg-default)',
      }}
    >
      {tones.map((tone) => (
        <div key={tone} style={row}>
          {variants.map((variant) => (
            <Button key={variant} variant={variant} tone={tone}>
              {variant}
            </Button>
          ))}
        </div>
      ))}
      <div style={row}>
        <Button size="xs">xs</Button>
        <Button size="sm">sm</Button>
        <Button size="md">md</Button>
        <Button size="lg">lg</Button>
      </div>
      <div style={row}>
        <Button startIcon={<Plus />}>New</Button>
        <Button variant="outline" tone="neutral" endIcon={<ArrowRight />}>
          Continue
        </Button>
        <Button variant="soft" tone="danger" iconOnly aria-label="Delete">
          <Trash />
        </Button>
        <Button loading>Save</Button>
        <Button loading loadingText="Saving…" variant="outline" tone="neutral">
          Save
        </Button>
        <Button disabled>Disabled</Button>
      </div>
    </div>
  )
}
