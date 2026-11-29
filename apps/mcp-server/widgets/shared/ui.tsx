/**
 * Layout primitives for the widgets, built from Matrix tokens with Panda.
 * Matrix has no Card/Badge/Table components yet. When it does, swap these
 * for them.
 */
import type { ReactNode } from 'react'
import { css, cx } from '../../styled-system/css'

export const formatUsd = (cents: number, compact = false) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(cents / 100)

export const formatDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export function Shell({ title, subtitle, actions, children }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <main className={css({ p: '4', display: 'flex', flexDirection: 'column', gap: '4' })}>
      <header className={css({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '3', flexWrap: 'wrap' })}>
        <div>
          <h1 className={css({ fontSize: 'lg', fontWeight: 'semibold', lineHeight: '1.3' })}>{title}</h1>
          {subtitle && <p className={css({ color: 'fg.muted', fontSize: 'sm' })}>{subtitle}</p>}
        </div>
        {actions && <div className={css({ display: 'flex', gap: '2', flexWrap: 'wrap' })}>{actions}</div>}
      </header>
      {children}
    </main>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cx(
        css({ borderWidth: '1px', borderColor: 'border.default', borderRadius: 'lg', bg: 'surface.default', p: '4' }),
        className,
      )}
    >
      {children}
    </section>
  )
}

export type BadgeTone = 'accent' | 'neutral' | 'danger'

const badgeTone: Record<BadgeTone, string> = {
  accent: css({ bg: 'accent.soft', color: 'accent.text' }),
  neutral: css({ bg: 'neutral.soft', color: 'fg.muted' }),
  danger: css({ bg: 'danger.soft', color: 'danger.text' }),
}

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cx(
        css({
          display: 'inline-flex',
          alignItems: 'center',
          px: '2',
          py: '0.5',
          borderRadius: 'sm',
          fontSize: 'xs',
          fontWeight: 'medium',
          textTransform: 'capitalize',
          whiteSpace: 'nowrap',
        }),
        badgeTone[tone],
      )}
    >
      {children}
    </span>
  )
}

export function Stat({ label, value, change, invert = false }: { label: string; value: ReactNode; change?: number | null; invert?: boolean }) {
  // For "bad" metrics such as churn, a rise is shown in the danger tone.
  const good = change == null || change === 0 ? null : invert ? change < 0 : change > 0
  return (
    <Card>
      <p className={css({ fontSize: 'xs', color: 'fg.muted', fontWeight: 'medium' })}>{label}</p>
      <p className={css({ fontSize: '2xl', fontWeight: 'semibold', fontVariantNumeric: 'tabular-nums', lineHeight: '1.3' })}>{value}</p>
      {change != null && (
        <p
          className={cx(
            css({ fontSize: 'xs', fontVariantNumeric: 'tabular-nums' }),
            good === null ? css({ color: 'fg.muted' }) : good ? css({ color: 'accent.text' }) : css({ color: 'danger.text' }),
          )}
        >
          {change > 0 ? '▲' : change < 0 ? '▼' : '•'} {Math.abs(change)}% vs previous period
        </p>
      )}
    </Card>
  )
}

export const table = {
  wrap: css({ overflowX: 'auto', borderWidth: '1px', borderColor: 'border.default', borderRadius: 'lg' }),
  table: css({ width: '100%', borderCollapse: 'collapse', fontSize: 'sm' }),
  th: css({
    textAlign: 'left',
    fontWeight: 'medium',
    color: 'fg.muted',
    fontSize: 'xs',
    px: '3',
    py: '2',
    bg: 'surface.hover',
    borderBottomWidth: '1px',
    borderColor: 'border.default',
    whiteSpace: 'nowrap',
  }),
  td: css({ px: '3', py: '2', borderBottomWidth: '1px', borderColor: 'border.default', verticalAlign: 'middle' }),
  num: css({ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }),
  row: css({ _last: { '& td': { borderBottomWidth: '0' } }, _hover: { bg: 'surface.hover' } }),
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className={css({ color: 'fg.muted', textAlign: 'center', py: '8' })}>{children}</p>
}

export function Loading() {
  return <Empty>Loading…</Empty>
}

export function ErrorNote({ error }: { error: Error }) {
  return (
    <p role="alert" className={css({ color: 'danger.text', bg: 'danger.subtle', borderRadius: 'md', p: '3' })}>
      {error.message}
    </p>
  )
}
