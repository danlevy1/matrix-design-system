import { useEffect, useRef, useState } from 'react'
import { css } from '../../styled-system/css'
import { syncThemeTo } from '../lib/theme'

interface Props {
  /** Bare page that renders only the artifact file (no docs or @matrix/react CSS). */
  src: string
  /** Generated artifact source, shown and copyable. */
  source: string
  fileName: string
  height?: number
}

/**
 * Renders the generated artifact in an isolated iframe, so what you see is
 * exactly what the inlined CSS produces — the same as inside a chat artifact.
 */
export function ArtifactPreview({ src, source, fileName, height = 220 }: Props) {
  const [copied, setCopied] = useState(false)
  const [showSource, setShowSource] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)

  // The frame is its own document, so mirror the docs theme into it, live.
  useEffect(() => {
    const sync = () => {
      const doc = frameRef.current?.contentDocument
      if (doc) syncThemeTo(doc)
    }
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const frame = frameRef.current
    frame?.addEventListener('load', sync)
    sync()
    return () => {
      observer.disconnect()
      frame?.removeEventListener('load', sync)
    }
  }, [])

  async function copy() {
    await navigator.clipboard.writeText(source)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const toolbarButton = css({
    fontSize: 'sm',
    px: '3',
    py: '1',
    borderWidth: '1px',
    borderColor: 'border.default',
    borderRadius: 'sm',
    bg: 'surface.default',
    cursor: 'pointer',
    _hover: { bg: 'surface.hover' },
  })

  return (
    <div className={css({ borderWidth: '1px', borderColor: 'border.default', borderRadius: 'lg', overflow: 'hidden', mb: '4' })}>
      <iframe
        ref={frameRef}
        src={src}
        title={`${fileName} artifact preview`}
        className={css({ display: 'block', width: '100%', border: 0 })}
        style={{ height }}
      />
      <div
        className={css({
          display: 'flex',
          gap: '2',
          alignItems: 'center',
          p: '3',
          borderTopWidth: '1px',
          borderColor: 'border.default',
        })}
      >
        <code className={css({ fontSize: 'sm', mr: 'auto' })}>{fileName}</code>
        <button type="button" className={toolbarButton} onClick={() => setShowSource((s) => !s)}>
          {showSource ? 'Hide source' : 'Show source'}
        </button>
        <button type="button" className={toolbarButton} onClick={copy}>
          {copied ? 'Copied' : 'Copy file'}
        </button>
      </div>
      {showSource && (
        <pre className={css({ m: '0!', borderRadius: '0!', maxH: '24rem', overflow: 'auto' })}>
          <code>{source}</code>
        </pre>
      )}
    </div>
  )
}
