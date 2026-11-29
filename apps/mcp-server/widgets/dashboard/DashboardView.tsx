import { Button } from '@matrix/react'
import { useState, type PointerEvent } from 'react'
import type { DailyMetric, MetricsDashboard, MetricsRange } from '../../src/data/schema'
import { css } from '../../styled-system/css'
import { Card, Shell, Stat, formatDate, formatUsd } from '../shared/ui'

const RANGES: MetricsRange[] = ['7d', '30d', '90d']
const W = 600
const H = 160

export interface DashboardViewProps {
  data: MetricsDashboard
  /** Range waiting on the server, if any. */
  pending: MetricsRange | null
  onRange: (range: MetricsRange) => void
}

export function DashboardView({ data, pending, onRange }: DashboardViewProps) {
  const { kpis } = data
  return (
    <Shell
      title="Metrics"
      subtitle={`${formatDate(data.from)} – ${formatDate(data.to)}`}
      actions={
        <div role="group" aria-label="Date range" className={css({ display: 'flex', gap: '1' })}>
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={data.range === r ? 'soft' : 'ghost'}
              tone="neutral"
              aria-pressed={data.range === r}
              loading={pending === r}
              onClick={() => data.range !== r && onRange(r)}
            >
              {r}
            </Button>
          ))}
        </div>
      }
    >
      <div className={css({ display: 'grid', gridTemplateColumns: { base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: '3' })}>
        <Stat label="MRR" value={formatUsd(kpis.mrrCents.current, true)} change={kpis.mrrCents.changePct} />
        <Stat label="Active users" value={kpis.activeUsers.current.toLocaleString('en-US')} change={kpis.activeUsers.changePct} />
        <Stat label="Signups" value={kpis.signups.current.toLocaleString('en-US')} change={kpis.signups.changePct} />
        <Stat label="Churned" value={kpis.churned.current.toLocaleString('en-US')} change={kpis.churned.changePct} invert />
      </div>
      <Card>
        <MrrChart series={data.series} />
      </Card>
      <Card>
        <SignupsChart series={data.series} />
      </Card>
    </Shell>
  )
}

const chartTitle = css({ fontSize: 'sm', fontWeight: 'semibold' })
const chartCaption = css({ fontSize: 'xs', color: 'fg.muted', fontVariantNumeric: 'tabular-nums', minHeight: '1.5em' })
const svgClass = css({ display: 'block', width: '100%', height: '160px', overflow: 'visible' })

function useHover(n: number) {
  const [i, setI] = useState<number | null>(null)
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setI(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - box.left) / box.width) * (n - 1)))))
  }
  return { i, onPointerMove: onMove, onPointerLeave: () => setI(null) }
}

function MrrChart({ series }: { series: DailyMetric[] }) {
  const values = series.map((d) => d.mrrCents)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pad = (max - min) * 0.1 || 1
  const x = (i: number) => (series.length === 1 ? W / 2 : (i / (series.length - 1)) * W)
  const y = (v: number) => H - ((v - (min - pad)) / (max - min + 2 * pad)) * H
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const hover = useHover(series.length)
  const shown = series[hover.i ?? series.length - 1]!
  return (
    <figure>
      <figcaption className={css({ display: 'flex', justifyContent: 'space-between', gap: '2', mb: '2' })}>
        <span className={chartTitle}>Monthly recurring revenue</span>
        <span className={chartCaption}>
          {formatDate(shown.date)} · {formatUsd(shown.mrrCents)}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={svgClass}
        role="img"
        aria-label={`MRR from ${formatUsd(values[0]!)} to ${formatUsd(values.at(-1)!)}`}
        onPointerMove={hover.onPointerMove}
        onPointerLeave={hover.onPointerLeave}
      >
        <path d={`${line} L${W},${H} L0,${H} Z`} className={css({ fill: 'accent.subtle' })} />
        <path d={line} vectorEffect="non-scaling-stroke" className={css({ fill: 'none', stroke: 'accent.solid', strokeWidth: '2' })} />
        {hover.i !== null && (
          <line
            x1={x(hover.i)}
            x2={x(hover.i)}
            y1={0}
            y2={H}
            vectorEffect="non-scaling-stroke"
            className={css({ stroke: 'border.default', strokeWidth: '1' })}
          />
        )}
      </svg>
    </figure>
  )
}

function SignupsChart({ series }: { series: DailyMetric[] }) {
  const max = Math.max(...series.map((d) => Math.max(d.signups, d.churned)), 1)
  const slot = W / series.length
  const bar = Math.max(1, slot * 0.35)
  const h = (v: number) => (v / max) * H
  const hover = useHover(series.length)
  const shown = series[hover.i ?? series.length - 1]!
  return (
    <figure>
      <figcaption className={css({ display: 'flex', justifyContent: 'space-between', gap: '2', mb: '2', flexWrap: 'wrap' })}>
        <span className={chartTitle}>
          Signups <Swatch className={css({ bg: 'accent.solid' })} /> and churn <Swatch className={css({ bg: 'danger.solid' })} />
        </span>
        <span className={chartCaption}>
          {formatDate(shown.date)} · {shown.signups} signups · {shown.churned} churned
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={svgClass}
        role="img"
        aria-label="Daily signups and churn"
        onPointerMove={hover.onPointerMove}
        onPointerLeave={hover.onPointerLeave}
      >
        {series.map((d, i) => (
          <g key={d.date} opacity={hover.i === null || hover.i === i ? 1 : 0.45}>
            <rect x={i * slot + slot * 0.1} y={H - h(d.signups)} width={bar} height={h(d.signups)} className={css({ fill: 'accent.solid' })} />
            <rect x={i * slot + slot * 0.1 + bar} y={H - h(d.churned)} width={bar} height={h(d.churned)} className={css({ fill: 'danger.solid' })} />
          </g>
        ))}
      </svg>
    </figure>
  )
}

function Swatch({ className }: { className: string }) {
  return <span aria-hidden className={`${css({ display: 'inline-block', width: '8px', height: '8px', borderRadius: 'sm', mx: '0.5' })} ${className}`} />
}
