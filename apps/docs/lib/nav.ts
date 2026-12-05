import { PAGES, SECTIONS } from '../data/pages'

export type DocPage = { section: string; slug: string; title: string }

export function pageUrl(page: { section: string; slug: string }): string {
  return '/' + page.section + '/' + page.slug + '/'
}

export function findPage(section: string, slug: string): DocPage | null {
  return PAGES.filter((p) => p.section === section && p.slug === slug)[0] || null
}

export function pagesIn(section: string): DocPage[] {
  return PAGES.filter((p) => p.section === section)
}

export function neighbours(section: string, slug: string): { prev: DocPage | null; next: DocPage | null } {
  const i = PAGES.findIndex((p) => p.section === section && p.slug === slug)
  return { prev: i > 0 ? PAGES[i - 1] : null, next: i >= 0 && i < PAGES.length - 1 ? PAGES[i + 1] : null }
}

export function sectionTitle(id: string): string {
  const found = SECTIONS.filter((s) => s.id === id)[0]
  return found ? found.title : id
}

export { PAGES, SECTIONS }
