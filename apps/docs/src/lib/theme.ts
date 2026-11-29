/**
 * Docs-site theme switcher. "system" removes `data-theme` so Matrix follows the
 * OS; "light" / "dark" set it on <html>, which every Matrix token reads.
 */
export const THEME_STORAGE_KEY = 'matrix-docs-theme'

export type ThemeChoice = 'system' | 'light' | 'dark'

function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage can be blocked; fall back to the OS.
  }
  return 'system'
}

function applyChoice(choice: ThemeChoice) {
  const root = document.documentElement
  if (choice === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', choice)
  for (const button of document.querySelectorAll<HTMLElement>('[data-theme-option]')) {
    button.setAttribute('aria-pressed', String(button.dataset.themeOption === choice))
  }
}

export function initThemeSwitcher() {
  applyChoice(readChoice())
  for (const button of document.querySelectorAll<HTMLElement>('[data-theme-option]')) {
    button.addEventListener('click', () => {
      const choice = button.dataset.themeOption as ThemeChoice
      try {
        if (choice === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
        else localStorage.setItem(THEME_STORAGE_KEY, choice)
      } catch {
        // Not persisted; still applies for this page.
      }
      applyChoice(choice)
    })
  }
}

/** Mirror this page's `data-theme` onto a same-origin document (the artifact preview iframe). */
export function syncThemeTo(target: Document) {
  const theme = document.documentElement.getAttribute('data-theme')
  if (theme) target.documentElement.setAttribute('data-theme', theme)
  else target.documentElement.removeAttribute('data-theme')
}
