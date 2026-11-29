import { Button } from '@matrix/react'
import { MessageSquareText } from 'lucide-react'
import type { ProjectDetail, User } from '../../src/data/schema'
import { css, cx } from '../../styled-system/css'
import { Badge, Card, Shell, formatDate, formatUsd, type BadgeTone } from '../shared/ui'

const STATUS_TONE: Record<ProjectDetail['project']['status'], BadgeTone> = { active: 'accent', paused: 'neutral', completed: 'neutral' }

export interface ProjectViewProps {
  data: ProjectDetail
  /** Present only when the host can take a chat message. */
  onAskForUpdate?: () => void
  asking?: boolean
}

export function ProjectView({ data, onAskForUpdate, asking }: ProjectViewProps) {
  const { project: p, owner, members } = data
  const spentPct = Math.round((p.spentCents / p.budgetCents) * 100)
  const overBudget = p.spentCents > p.budgetCents
  return (
    <Shell
      title={
        <span className={css({ display: 'inline-flex', alignItems: 'center', gap: '2' })}>
          {p.name} <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge>
        </span>
      }
      subtitle={`${formatDate(p.startDate)} – ${formatDate(p.dueDate)} · Owner ${owner.name}`}
      actions={
        onAskForUpdate && (
          <Button size="sm" variant="outline" tone="neutral" startIcon={<MessageSquareText />} loading={asking} onClick={onAskForUpdate}>
            Draft status update
          </Button>
        )
      }
    >
      <div className={css({ display: 'grid', gridTemplateColumns: { base: '1fr', sm: '1fr 1fr' }, gap: '3' })}>
        <Card>
          <Meter label="Progress" value={`${p.progress}%`} pct={p.progress} />
        </Card>
        <Card>
          <Meter
            label="Budget"
            value={`${formatUsd(p.spentCents)} of ${formatUsd(p.budgetCents)}`}
            pct={spentPct}
            danger={overBudget}
            note={overBudget ? `${spentPct - 100}% over budget` : `${100 - spentPct}% remaining`}
          />
        </Card>
      </div>
      <Card>
        <h2 className={css({ fontSize: 'sm', fontWeight: 'semibold', mb: '3' })}>Team · {members.length}</h2>
        <ul className={css({ display: 'grid', gridTemplateColumns: { base: '1fr', sm: '1fr 1fr' }, gap: '3' })}>
          {members.map((m) => (
            <Member key={m.id} user={m} owner={m.id === owner.id} />
          ))}
        </ul>
      </Card>
    </Shell>
  )
}

function Meter({ label, value, pct, danger, note }: { label: string; value: string; pct: number; danger?: boolean; note?: string }) {
  return (
    <div>
      <div className={css({ display: 'flex', justifyContent: 'space-between', gap: '2', mb: '2' })}>
        <span className={css({ fontSize: 'xs', color: 'fg.muted', fontWeight: 'medium' })}>{label}</span>
        <span className={css({ fontSize: 'sm', fontWeight: 'semibold', fontVariantNumeric: 'tabular-nums' })}>{value}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(pct, 100)}
        className={css({ height: '6px', borderRadius: 'sm', bg: 'neutral.soft', overflow: 'hidden' })}
      >
        <div
          className={cx(css({ height: '100%', borderRadius: 'sm' }), danger ? css({ bg: 'danger.solid' }) : css({ bg: 'accent.solid' }))}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      {note && <p className={cx(css({ fontSize: 'xs', mt: '1.5' }), danger ? css({ color: 'danger.text' }) : css({ color: 'fg.muted' }))}>{note}</p>}
    </div>
  )
}

function Member({ user, owner }: { user: User; owner: boolean }) {
  const initials = user.name
    .split(' ')
    .map((s) => s[0])
    .join('')
  return (
    <li className={css({ display: 'flex', alignItems: 'center', gap: '3', minW: '0' })}>
      <span
        aria-hidden
        className={css({
          flexShrink: '0',
          w: '8',
          h: '8',
          borderRadius: 'full',
          display: 'grid',
          placeItems: 'center',
          fontSize: 'xs',
          fontWeight: 'semibold',
          bg: 'accent.soft',
          color: 'accent.text',
        })}
      >
        {initials}
      </span>
      <span className={css({ minW: '0' })}>
        <span className={css({ display: 'flex', alignItems: 'center', gap: '1.5', fontWeight: 'medium' })}>
          {user.name} {owner && <Badge>Owner</Badge>}
        </span>
        <span className={css({ display: 'block', color: 'fg.muted', fontSize: 'xs', truncate: true })}>
          {user.team} · {user.email}
        </span>
      </span>
    </li>
  )
}
