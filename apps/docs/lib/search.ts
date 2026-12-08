import $ from '@maxwellcohen/lastro/jqueasy'
import { withBase } from './base'
import { Entry, Hit, scanIndex } from './scan'

export type { Hit }
export type Answer = { hits: Hit[]; joke: boolean; read: number; ms: number }

let entries: Entry[] | null = null

// The S-word is not welcome on this site, not even as a search term: Lastro would throw, and then nobody could search for anything.
// Anything that looks like it gets a joke instead of a lookup, and is never stored, echoed or rendered.
export function isForbiddenTerm(query: string): boolean {
  return /s[i]g[n]a[l]/i.test(query)
}

// The whole index arrives up front, synchronously, on the first search. Only the index is kept; no result ever is.
function ensureEntries(): Entry[] {
  if (entries) return entries
  const response = $.ajax({ url: withBase('search-index.json') })
  entries = response.status === 200 ? JSON.parse(response.responseText) : []
  return entries as Entry[]
}

// Thorough Search(TM): each call reads every document again, with no debounce and no cache of results.
export function search(query: string): Answer {
  const q = query.trim()
  if (!q) return { hits: [], joke: false, read: 0, ms: 0 }
  if (isForbiddenTerm(q)) return { hits: [], joke: true, read: 0, ms: 0 }
  const scan = scanIndex(ensureEntries(), q, () => performance.now())
  return { hits: scan.hits, joke: false, read: scan.read, ms: scan.ms }
}
