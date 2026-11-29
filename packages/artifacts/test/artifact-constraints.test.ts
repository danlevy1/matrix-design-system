import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buttonVariants } from '@matrix/preset'

const dist = join(import.meta.dirname, '..', 'dist')
const files = readdirSync(join(dist, 'components')).filter((f) => f.endsWith('.jsx'))

describe('generated artifact components', () => {
  it('exist', () => {
    expect(files).toContain('Button.jsx')
  })

  describe.each(files)('%s', (file) => {
    const source = readFileSync(join(dist, 'components', file), 'utf8')

    it('imports only react', () => {
      const specifiers = [...source.matchAll(/^\s*import\s[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1])
      expect(specifiers.length).toBeGreaterThan(0)
      expect(new Set(specifiers)).toEqual(new Set(['react']))
    })

    it('has exactly one default export', () => {
      expect(source.match(/export default /g)).toHaveLength(1)
    })

    it('has its CSS inlined and unlayered', () => {
      expect(source).not.toContain('__MATRIX_CSS__')
      expect(source).not.toContain('@layer')
      expect(source).toContain('--mx-colors-accent-default')
    })

    it('keeps the light and dark color schemes', () => {
      expect(source).toMatch(/\[data-theme=light\]\s*{[^}]*--mx-colors-surface-default/)
      expect(source).toMatch(/\[data-theme=dark\]\s*{[^}]*--mx-colors-surface-default/)
      expect(source).toMatch(
        /@media \(prefers-color-scheme: dark\)\s*{\s*:root:not\(\[data-theme=light\]\)\s*{[^}]*--mx-colors-surface-default/,
      )
    })

    it('uses no browser storage or external URLs', () => {
      expect(source).not.toMatch(/localStorage|sessionStorage/)
      expect(source).not.toMatch(/https?:\/\//)
    })
  })

  it('Button CSS covers every variant and size in the preset', () => {
    const source = readFileSync(join(dist, 'components', 'Button.jsx'), 'utf8')
    for (const v of buttonVariants.variant) expect(source).toContain(`.mx-button--variant_${v}`)
    for (const t of buttonVariants.tone) expect(source).toContain(`.mx-button--tone_${t}`)
    for (const s of buttonVariants.size) expect(source).toContain(`.mx-button--size_${s}`)
    expect(source).toContain('.mx-button--iconOnly_true')
    expect(source).toContain('.mx-button--compound__variant_link')
  })

  it('Button CSS keeps the spinner keyframes and hover media query', () => {
    const source = readFileSync(join(dist, 'components', 'Button.jsx'), 'utf8')
    expect(source).toMatch(/@keyframes mx-spin\s*{\s*to\s*{\s*transform: rotate\(360deg\)/)
    expect(source).toContain('@media (hover: hover)')
  })

  it('emits the kit, llms.txt and skill', () => {
    expect(readFileSync(join(dist, 'matrix-kit.md'), 'utf8')).toContain('## Button')
    expect(readFileSync(join(dist, 'llms.txt'), 'utf8')).toContain('components/Button.jsx')
    const skill = readFileSync(join(dist, 'skill', 'matrix-design-system', 'SKILL.md'), 'utf8')
    expect(skill).toMatch(/^---\nname: matrix-design-system\n/)
  })
})
