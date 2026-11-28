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

/** Keep token custom properties plus only the rules for one recipe. */
export function cssForRecipe(root: Root, prefix: string, recipe: string): string {
  const out = root.clone()
  const recipeClass = new RegExp(`\\.${prefix}-${recipe}(?![\\w-])|\\.${prefix}-${recipe}--`)
  out.walkRules((rule) => {
    const isTokens = rule.selector.includes(':root')
    if (!isTokens && !recipeClass.test(rule.selector)) rule.remove()
  })
  return out.toString().trim() + '\n'
}

/** Make arbitrary text safe inside a JS template literal. */
export function toTemplateLiteral(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
}
