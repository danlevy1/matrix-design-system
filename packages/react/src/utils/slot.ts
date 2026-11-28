import { version, type CSSProperties, type ReactElement, type Ref, type RefCallback } from 'react'

type AnyProps = Record<string, unknown>

/** Combine refs so one element can satisfy several of them. */
export function composeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups: (() => void)[] = []
    for (const ref of refs) {
      if (typeof ref === 'function') {
        const cleanup = ref(node)
        if (typeof cleanup === 'function') cleanups.push(cleanup)
      } else if (ref) {
        ;(ref as { current: T | null }).current = node
      }
    }
    if (cleanups.length) return () => cleanups.forEach((fn) => fn())
  }
}

const isHandler = (key: string, value: unknown) => /^on[A-Z]/.test(key) && typeof value === 'function'

/**
 * Merge the props a component wants on an element with the props already on it
 * (Radix `Slot` semantics). Child props win, except:
 *   - event handlers run child first, then ours — unless the child called `preventDefault()`
 *   - `className`s are concatenated
 *   - `style`s are shallow-merged, child winning
 */
export function mergeProps(ours: AnyProps, theirs: AnyProps): AnyProps {
  const merged: AnyProps = { ...ours, ...theirs }
  for (const key of Object.keys(theirs)) {
    const a = ours[key]
    const b = theirs[key]
    if (isHandler(key, a) && isHandler(key, b)) {
      merged[key] = (event: { defaultPrevented?: boolean }, ...args: unknown[]) => {
        ;(b as (...x: unknown[]) => void)(event, ...args)
        if (!event?.defaultPrevented) (a as (...x: unknown[]) => void)(event, ...args)
      }
    } else if (key === 'className' && a && b) {
      merged[key] = `${a as string} ${b as string}`
    } else if (key === 'style' && a && b) {
      merged[key] = { ...(a as CSSProperties), ...(b as CSSProperties) }
    } else if (b === undefined && a !== undefined) {
      merged[key] = a
    }
  }
  return merged
}

/** The ref on a React element, read the right way for React 18 and 19. */
export function getElementRef(element: ReactElement): Ref<unknown> | undefined {
  if (Number.parseInt(version, 10) >= 19) return (element.props as { ref?: Ref<unknown> }).ref
  return (element as unknown as { ref?: Ref<unknown> }).ref
}
