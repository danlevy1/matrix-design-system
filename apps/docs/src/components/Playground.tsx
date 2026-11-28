import { useState, type ReactNode } from 'react'
import { ArrowRight, Download, ExternalLink, Plus, Settings, Trash2 } from 'lucide-react'
import { Button, type ButtonSize, type ButtonTone, type ButtonVariant } from '@matrix/react'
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
const row = css({ display: 'flex', gap: '3', alignItems: 'center', flexWrap: 'wrap' })
const label = css({ fontSize: 'xs', color: 'fg.muted', w: '4rem', flexShrink: 0, fontFamily: 'mono' })

function Example({ children }: { children: ReactNode }) {
  return (
    <div className={css({ display: 'grid', gap: '4', p: '6', borderWidth: '1px', borderColor: 'border.default', borderRadius: 'lg', mb: '4', overflowX: 'auto' })}>
      {children}
    </div>
  )
}

function Select<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <label>
      {name}
      <select className={select} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function Check({ name, checked, onChange }: { name: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {name}
    </label>
  )
}

export function Playground() {
  const [variant, setVariant] = useState<ButtonVariant>('solid')
  const [tone, setTone] = useState<ButtonTone>('accent')
  const [size, setSize] = useState<ButtonSize>('md')
  const [icons, setIcons] = useState<'none' | 'start' | 'end' | 'both' | 'iconOnly'>('none')
  const [disabled, setDisabled] = useState(false)
  const [focusable, setFocusable] = useState(false)
  const [loading, setLoading] = useState(false)
  const [withLoadingText, setWithLoadingText] = useState(false)
  const [fullWidth, setFullWidth] = useState(false)
  const [clicks, setClicks] = useState(0)

  const iconOnly = icons === 'iconOnly'

  return (
    <div className={frame}>
      <div className={stage}>
        <Button
          variant={variant}
          tone={tone}
          size={size}
          iconOnly={iconOnly}
          fullWidth={fullWidth}
          disabled={disabled}
          focusableWhenDisabled={focusable}
          loading={loading}
          loadingText={withLoadingText ? 'Saving…' : undefined}
          startIcon={icons === 'start' || icons === 'both' ? <Plus /> : undefined}
          endIcon={icons === 'end' || icons === 'both' ? <ArrowRight /> : undefined}
          aria-label={iconOnly ? 'Add' : undefined}
          onClick={() => setClicks((c) => c + 1)}
        >
          {iconOnly ? <Plus /> : `Clicked ${clicks} ${clicks === 1 ? 'time' : 'times'}`}
        </Button>
      </div>
      <div className={controls}>
        <Select name="variant" value={variant} options={buttonVariants.variant} onChange={setVariant} />
        <Select name="tone" value={tone} options={buttonVariants.tone} onChange={setTone} />
        <Select name="size" value={size} options={buttonVariants.size} onChange={setSize} />
        <Select name="icons" value={icons} options={['none', 'start', 'end', 'both', 'iconOnly'] as const} onChange={setIcons} />
        <Check name="loading" checked={loading} onChange={setLoading} />
        <Check name="loadingText" checked={withLoadingText} onChange={setWithLoadingText} />
        <Check name="disabled" checked={disabled} onChange={setDisabled} />
        <Check name="focusableWhenDisabled" checked={focusable} onChange={setFocusable} />
        <Check name="fullWidth" checked={fullWidth} onChange={setFullWidth} />
      </div>
    </div>
  )
}

export function VariantGrid() {
  return (
    <Example>
      {buttonVariants.tone.map((tone) => (
        <div key={tone} className={row}>
          <span className={label}>{tone}</span>
          {buttonVariants.variant.map((variant) => (
            <Button key={variant} variant={variant} tone={tone}>
              {variant}
            </Button>
          ))}
        </div>
      ))}
    </Example>
  )
}

export function SizeGrid() {
  return (
    <Example>
      {buttonVariants.size.map((size) => (
        <div key={size} className={row}>
          <span className={label}>{size}</span>
          <Button size={size}>Button</Button>
          <Button size={size} variant="outline" tone="neutral" startIcon={<Download />}>
            Download
          </Button>
          <Button size={size} variant="soft" tone="neutral" iconOnly aria-label="Settings">
            <Settings />
          </Button>
        </div>
      ))}
    </Example>
  )
}

export function IconExamples() {
  return (
    <Example>
      <div className={row}>
        <Button startIcon={<Plus />}>New project</Button>
        <Button variant="outline" tone="neutral" endIcon={<ArrowRight />}>
          Continue
        </Button>
        <Button variant="soft" tone="danger" startIcon={<Trash2 />}>
          Delete
        </Button>
        <Button variant="ghost" tone="neutral" iconOnly aria-label="Settings">
          <Settings />
        </Button>
        <Button variant="outline" tone="danger" iconOnly aria-label="Delete">
          <Trash2 />
        </Button>
      </div>
    </Example>
  )
}

export function LoadingExamples() {
  const [saving, setSaving] = useState(false)
  function save() {
    setSaving(true)
    setTimeout(() => setSaving(false), 2000)
  }
  return (
    <Example>
      <div className={row}>
        <Button loading={saving} onClick={save}>
          Save changes
        </Button>
        <Button variant="outline" tone="neutral" loading={saving} loadingText="Saving…" onClick={save}>
          Save changes
        </Button>
        <Button variant="soft" loading={saving} loadingText="Uploading" spinnerPlacement="end" onClick={save}>
          Upload
        </Button>
      </div>
    </Example>
  )
}

export function DisabledExamples() {
  return (
    <Example>
      <div className={row}>
        <Button disabled>Native disabled</Button>
        <Button disabled focusableWhenDisabled title="You need edit access">
          Focusable when disabled
        </Button>
      </div>
    </Example>
  )
}

export function AsChildExamples() {
  return (
    <Example>
      <div className={row}>
        <Button asChild variant="outline" tone="neutral" endIcon={<ExternalLink />}>
          <a href="https://lucide.dev" target="_blank" rel="noreferrer">
            Lucide icons
          </a>
        </Button>
        <p className={css({ m: '0!' })}>
          Read the{' '}
          <Button asChild variant="link">
            <a href="#props">props table</a>
          </Button>{' '}
          below.
        </p>
      </div>
    </Example>
  )
}

export function FullWidthExample() {
  return (
    <Example>
      <div className={css({ display: 'grid', gap: '2', maxW: '20rem' })}>
        <Button fullWidth>Sign in</Button>
        <Button fullWidth variant="outline" tone="neutral">
          Create account
        </Button>
      </div>
    </Example>
  )
}
