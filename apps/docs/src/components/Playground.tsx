import { useState } from 'react'
import { Button, type ButtonSize, type ButtonVariant } from '@matrix/react'
import { buttonVariants } from '@matrix/preset'
import { css } from '../../styled-system/css'

const frame = css({
  borderWidth: '1px',
  borderColor: 'border.default',
  borderRadius: 'lg',
  overflow: 'hidden',
  mb: '4',
})
const stage = css({ p: '8', display: 'flex', justifyContent: 'center', bg: 'surface.hover' })
const controls = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '4',
  p: '3',
  borderTopWidth: '1px',
  borderColor: 'border.default',
  fontSize: 'sm',
})
const select = css({ borderWidth: '1px', borderColor: 'border.default', borderRadius: 'sm', px: '2', py: '1', ml: '2' })

export function Playground() {
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('md')
  const [disabled, setDisabled] = useState(false)
  const [clicks, setClicks] = useState(0)

  return (
    <div className={frame}>
      <div className={stage}>
        <Button variant={variant} size={size} disabled={disabled} onClick={() => setClicks((c) => c + 1)}>
          Clicked {clicks} {clicks === 1 ? 'time' : 'times'}
        </Button>
      </div>
      <div className={controls}>
        <label>
          variant
          <select className={select} value={variant} onChange={(e) => setVariant(e.target.value as ButtonVariant)}>
            {buttonVariants.variant.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          size
          <select className={select} value={size} onChange={(e) => setSize(e.target.value as ButtonSize)}>
            {buttonVariants.size.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} /> disabled
        </label>
      </div>
    </div>
  )
}

export function VariantGrid() {
  return (
    <div className={css({ display: 'grid', gap: '3', p: '6', borderWidth: '1px', borderColor: 'border.default', borderRadius: 'lg', mb: '4' })}>
      {buttonVariants.variant.map((variant) => (
        <div key={variant} className={css({ display: 'flex', gap: '3', alignItems: 'center', flexWrap: 'wrap' })}>
          {buttonVariants.size.map((size) => (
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
