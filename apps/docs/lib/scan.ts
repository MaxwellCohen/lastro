// Thorough Search(TM): every query reads every document, front to back, with nothing remembered between keystrokes.
// No imports, so scripts/check-site.cjs can run it as it is.

export type Entry = { id: string; url: string; title: string; section: string; headings: string; text: string }
export type Hit = { url: string; title: string; section: string; before: string; match: string; after: string }
export type Scan = { hits: Hit[]; read: number; ms: number }

export const MAX_HITS = 8
// Occurrences counted per field and term. A cap keeps a pathological query from reading forever.
export const MAX_COUNT = 1000

function occurrences(haystack: string, term: string): number {
  let count = 0
  let at = haystack.indexOf(term)
  while (at >= 0 && count < MAX_COUNT) {
    count++
    at = haystack.indexOf(term, at + term.length)
  }
  return count
}

// Splits a query into lower-case terms.
export function queryTerms(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s\-_/.:,]+/)
    .filter(Boolean)
}

// A short piece of text around the first term found, split so the match can be marked.
export function snippet(text: string, terms: string[]): { before: string; match: string; after: string } {
  const lower = text.toLowerCase()
  let at = -1
  let length = 0
  terms.forEach((term) => {
    const found = lower.indexOf(term)
    if (found >= 0 && (at < 0 || found < at)) {
      at = found
      length = term.length
    }
  })
  if (at < 0) return { before: text.slice(0, 120) + (text.length > 120 ? '...' : ''), match: '', after: '' }
  const start = Math.max(0, at - 50)
  return {
    before: (start > 0 ? '...' : '') + text.slice(start, at),
    match: text.slice(at, at + length),
    after: text.slice(at + length, at + length + 80) + (at + length + 80 < text.length ? '...' : ''),
  }
}

// Scores every entry (title counts ten, headings four, text one; a page that has all the terms counts double),
// and reports how many documents were read and how long that took by the given clock.
export function scanIndex(entries: Entry[], query: string, clock: () => number): Scan {
  const started = clock()
  const terms = queryTerms(query)
  const scored: { entry: Entry; score: number; order: number }[] = []
  let read = 0
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    read++
    if (!terms.length) continue
    const title = entry.title.toLowerCase()
    const headings = entry.headings.toLowerCase()
    const text = entry.text.toLowerCase()
    let score = 0
    let every = true
    for (let t = 0; t < terms.length; t++) {
      const found = occurrences(title, terms[t]) * 10 + occurrences(headings, terms[t]) * 4 + occurrences(text, terms[t])
      if (!found) every = false
      score += found
    }
    if (score) scored.push({ entry, score: every ? score * 2 : score, order: i })
  }
  scored.sort((a, b) => b.score - a.score || a.order - b.order)
  const hits = scored.slice(0, MAX_HITS).map((s) => ({ url: s.entry.url, title: s.entry.title, section: s.entry.section, ...snippet(s.entry.text, terms) }))
  return { hits, read, ms: clock() - started }
}

// The footer line under the results.
export function scanFooterText(scan: Scan): string {
  return 'Scanned ' + scan.read + (scan.read === 1 ? ' document' : ' documents') + ' in ' + scan.ms.toFixed(2) + ' ms. Nothing was cached.'
}
