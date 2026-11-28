import React from 'react'

/* Matrix Design System · Button
 * Self-contained: needs only React. Paste the whole file into an artifact,
 * or copy MATRIX_BUTTON_CSS, useMatrixButtonStyles and Button into your own component.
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

/**
 * @typedef {object} MatrixButtonProps
 * @property {'primary' | 'secondary' | 'ghost'} [variant='primary']
 * @property {'sm' | 'md' | 'lg'} [size='md']
 */

/** @param {MatrixButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>} props */
export function Button({ variant = 'primary', size = 'md', type = 'button', className, ...rest }) {
  useMatrixButtonStyles()
  const classes = ['mx-button', `mx-button--variant_${variant}`, `mx-button--size_${size}`, className]
    .filter(Boolean)
    .join(' ')
  return <button type={type} className={classes} {...rest} />
}

export default function ButtonPreview() {
  const variants = ['primary', 'secondary', 'ghost']
  const sizes = ['sm', 'md', 'lg']
  return (
    <div style={{ display: 'grid', gap: 16, padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {sizes.map((size) => (
            <Button key={size} variant={variant} size={size}>
              {variant} {size}
            </Button>
          ))}
          <Button variant={variant} disabled>
            disabled
          </Button>
        </div>
      ))}
    </div>
  )
}
