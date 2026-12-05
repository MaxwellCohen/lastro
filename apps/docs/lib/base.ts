// Everything in this site lives under a base path (/lastro/ on GitHub Pages), so every URL is built here, carefully, once.
export function baseUrl(): string {
  return window.__LASTRO_BASE__ || '/'
}

export function withBase(path: string): string {
  return baseUrl() + path.replace(/^\/+/, '')
}

export function currentPath(): string {
  const base = baseUrl()
  const path = window.location.pathname
  return '/' + (path.indexOf(base) === 0 ? path.slice(base.length) : path.replace(/^\//, ''))
}
