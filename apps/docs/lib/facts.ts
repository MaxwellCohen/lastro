// Pure helpers behind the docs site features. No DOM and no imports, so scripts/check-site.cjs can run them as they are.

export const WORDS_PER_MINUTE = 40

export type Crumb = { label: string; href: string | null; current: boolean }
type Listed = { section: string; slug: string; title: string }
type Section = { id: string; title: string }

// Counts the words in a piece of text. A word is anything between whitespace.
export function countWords(text: string): number {
  const words = String(text).split(/\s+/)
  let count = 0
  for (let i = 0; i < words.length; i++) if (words[i]) count++
  return count
}

// Minutes to read a number of words at 40 words per minute, rounded up, never less than one.
export function readingMinutes(words: number): number {
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

// The sentence shown under every title: Reading Time Estimates(TM).
export function readingTimeText(words: number): string {
  const minutes = readingMinutes(words)
  return 'Estimated reading time: ' + minutes + (minutes === 1 ? ' minute' : ' minutes') + '. Lastro reads carefully.'
}

// The current time to the millisecond, in UTC, for the footer.
export function formatNow(now: Date): string {
  const iso = now.toISOString()
  return iso.slice(0, 10) + ' ' + iso.slice(11, 23) + ' UTC'
}

// The footer sentence: Last Updated Honesty(TM).
export function lastRenderedText(now: Date): string {
  return 'Last rendered: ' + formatNow(now) + '. It will be rendered again.'
}

// Counts of what a page contains, as measured from its DOM.
export type PageCounts = { headings: number; paragraphs: number; tables: number; codeBlocks: number }

function plural(count: number, noun: string): string {
  return count + ' ' + noun + (count === 1 ? '' : 's')
}

// The sentence under the "On this page" list: Table of Contents Completeness(TM).
export function pageCountsText(counts: PageCounts): string {
  return 'This page contains ' + plural(counts.headings, 'heading') + ', ' + plural(counts.paragraphs, 'paragraph') + ', ' + plural(counts.tables, 'table') + ' and ' + plural(counts.codeBlocks, 'code block') + '. All were counted.'
}

// The trail for a page: two places that are not on the site, then every ancestor, then the page. Breadcrumb Sincerity(TM).
export function breadcrumbs(pages: Listed[], sections: Section[], section: string, title: string): Crumb[] {
  const trail: Crumb[] = [
    { label: 'The Internet', href: null, current: false },
    { label: 'Your Computer', href: null, current: false },
  ]
  const home = !section && title.indexOf('Lastro') === 0
  trail.push({ label: 'Lastro docs', href: home ? null : '/', current: home })
  if (home) return trail
  const group = sections.filter((s) => s.id === section)[0]
  if (group) {
    const first = pages.filter((p) => p.section === section)[0]
    trail.push({ label: group.title, href: first ? '/' + first.section + '/' + first.slug + '/' : null, current: false })
  }
  trail.push({ label: title, href: null, current: true })
  return trail
}

// Every page, ordered by title, for the not-found page.
export function alphabetical(pages: Listed[]): Listed[] {
  return pages.slice().sort((a, b) => a.title.localeCompare(b.title))
}
