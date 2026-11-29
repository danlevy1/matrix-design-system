import postcss, { type Root } from 'postcss'

/**
 * Chat hosts (e.g. Claude's Tailwind preflight) ship *unlayered* CSS, which
 * always beats layered CSS regardless of specificity. Panda wraps everything in
 * `@layer`, so we unwrap the layers and drop Panda's marker rule. The `mx-`
 * class prefix keeps the now-unlayered rules from colliding with the host.
 */
export function flattenLayers(css: string): Root {
  const root = postcss.parse(css)
  root.walkAtRules('layer', (rule) => {
    if (!rule.nodes) rule.remove()
    else rule.replaceWith(rule.nodes)
  })
  // Unwrapping can expose nested layers; repeat until none remain.
  let again = false
  root.walkAtRules('layer', () => {
    again = true
  })
  if (again) return flattenLayers(root.toString())
  root.walkDecls('--made-with-panda', (decl) => {
    const parent = decl.parent
    decl.remove()
    if (parent && 'nodes' in parent && parent.nodes?.length === 0) parent.remove()
  })
  return root
}

/**
 * Keep token custom properties plus only the rules for one recipe. Token rules
 * are the `:root` rules and their `[data-theme=…]` color-scheme overrides
 * (including the `prefers-color-scheme` media query).
 */
export function cssForRecipe(root: Root, prefix: string, recipe: string): string {
  const out = root.clone()
  const recipeClass = new RegExp(`\\.${prefix}-${recipe}(?![\\w-])|\\.${prefix}-${recipe}--`)
  out.walkRules((rule) => {
    // Keyframe steps (`from`, `to`, `50%`) belong to their @keyframes, kept below.
    if (rule.parent?.type === 'atrule' && /keyframes$/.test((rule.parent as { name: string }).name)) return
    const isTokens = rule.selector.includes(':root') || /^\[data-theme=\w+\]$/.test(rule.selector)
    if (!isTokens && !recipeClass.test(rule.selector)) rule.remove()
  })
  // Drop @keyframes no kept rule animates, then at-rules (e.g. @media) left empty.
  const css = out.toString()
  out.walkAtRules(/keyframes$/, (rule) => {
    const used = new RegExp(`animation(-name)?:[^;]*\\b${rule.params}\\b`).test(css)
    if (!used) rule.remove()
  })
  out.walkAtRules((rule) => {
    if (rule.nodes && rule.nodes.length === 0) rule.remove()
  })
  return out.toString().trim() + '\n'
}

/** Make arbitrary text safe inside a JS template literal. */
export function toTemplateLiteral(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
}
