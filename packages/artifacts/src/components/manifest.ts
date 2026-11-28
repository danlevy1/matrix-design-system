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
    description: 'Clickable action button with primary, secondary and ghost variants in three sizes.',
    usage: [
      '| Prop | Type | Default |',
      '| --- | --- | --- |',
      "| `variant` | `'primary' \\| 'secondary' \\| 'ghost'` | `'primary'` |",
      "| `size` | `'sm' \\| 'md' \\| 'lg'` | `'md'` |",
      '| `disabled` | `boolean` | `false` |',
      "| `type` | `'button' \\| 'submit' \\| 'reset'` | `'button'` |",
      '',
      'Use one `primary` button per view for the main action; `secondary` for alternatives; `ghost` for low-emphasis actions.',
    ].join('\n'),
  },
]
