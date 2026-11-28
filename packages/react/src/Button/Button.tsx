import { forwardRef, type ButtonHTMLAttributes } from 'react'
import type { ButtonSize, ButtonVariant } from '@matrix/preset'
import { cx } from '../../styled-system/css'
import { button } from '../../styled-system/recipes'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. @default 'primary' */
  variant?: ButtonVariant
  /** Height, padding and font size. @default 'md' */
  size?: ButtonSize
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', type = 'button', className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(button({ variant, size }), className)}
      {...rest}
    />
  )
})
