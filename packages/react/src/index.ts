export { Button } from './Button/Button'
export type { ButtonProps } from './Button/Button'
export type { ButtonSize, ButtonTone, ButtonVariant } from '@matrix/preset'
/**
 * The button's class-name function, for giving button styles to an element you
 * can't wrap (shadcn's `buttonVariants`). Prefer `<Button asChild>` when you can.
 */
export { button as buttonStyles } from '../styled-system/recipes'
