/** Every artifact component. Add an entry here when you add a component. */
export interface ArtifactComponent {
  /** Export name and file name (`<name>.jsx`). */
  name: string
  /** Recipe key in @matrix/preset; selects which CSS rules get inlined. */
  recipe: string
  description: string
  /** Markdown usage notes shown to the model. */
  usage: string
}

export const components: ArtifactComponent[] = [
  {
    name: 'Button',
    recipe: 'button',
    description:
      'Action button: five variants (solid, soft, outline, ghost, link) × three tones (accent, neutral, danger) in four sizes, with icons, icon-only, loading and asChild.',
    usage: [
      '| Prop | Type | Default |',
      '| --- | --- | --- |',
      "| `variant` | `'solid' \\| 'soft' \\| 'outline' \\| 'ghost' \\| 'link'` | `'solid'` |",
      "| `tone` | `'accent' \\| 'neutral' \\| 'danger'` | `'accent'` |",
      "| `size` | `'xs' \\| 'sm' \\| 'md' \\| 'lg'` | `'md'` |",
      '| `startIcon` / `endIcon` | `ReactNode` | — |',
      '| `iconOnly` | `boolean` (pass `aria-label`) | `false` |',
      '| `fullWidth` | `boolean` | `false` |',
      '| `loading` | `boolean` | `false` |',
      '| `loadingText` | `ReactNode` | — |',
      "| `spinnerPlacement` | `'start' \\| 'end'` | `'start'` |",
      '| `disabled` | `boolean` | `false` |',
      '| `focusableWhenDisabled` | `boolean` | `false` |',
      '| `asChild` | `boolean` (style a single child such as `<a>`) | `false` |',
      "| `type` | `'button' \\| 'submit' \\| 'reset'` | `'button'` |",
      '',
      'Emphasis: one `solid` button per view for the main action; `outline` or `soft` for alternatives; `ghost` for toolbars and low-emphasis actions; `link` inside text. Use `tone="neutral"` for everyday actions and `tone="danger"` for destructive ones.',
      '',
      "Icons: pass Lucide icons as `startIcon`, `endIcon` or the child of an `iconOnly` button. In Claude artifacts `lucide-react` is available (`import { Plus } from 'lucide-react'`); elsewhere use an inline `<svg>`. Do not set icon sizes; the button sizes them.",
      '',
      '```jsx',
      '<Button startIcon={<Plus />}>New file</Button>',
      '<Button variant="outline" tone="neutral" loading={saving} loadingText="Saving…">Save</Button>',
      '<Button variant="ghost" tone="neutral" iconOnly aria-label="Delete"><Trash2 /></Button>',
      '<Button asChild variant="link"><a href="#details">Details</a></Button>',
      '```',
    ].join('\n'),
  },
]
