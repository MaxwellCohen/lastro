// Light, dark, or whatever the operating system prefers until someone clicks the button.
const KEY = 'lastro-docs-theme'

export type Theme = 'light' | 'dark'

export function systemTheme(): Theme {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function storedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch (error) {
    return null
  }
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(KEY, theme)
  } catch (error) {
    // private window: the choice lasts until the next page, like most of our promises
  }
}

export function initialTheme(): Theme {
  return storedTheme() || systemTheme()
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme)
}
