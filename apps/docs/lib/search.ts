import $ from '@maxwellcohen/lastro/jqueasy'
import lunr from 'lunr'
import { withBase } from './base'

type Entry = { id: string; url: string; title: string; section: string; headings: string; text: string }
export type Hit = { url: string; title: string; section: string; before: string; match: string; after: string }
export type Answer = { hits: Hit[]; joke: boolean }

let entries: Entry[] | null = null
let index: any = null

// The S-word is not welcome on this site, not even as a search term: Lastro would throw, and then nobody could search for anything.
// Anything that looks like it gets a joke instead of a lookup, and is never stored, echoed or rendered.
export function isForbiddenTerm(query: string): boolean {
  return /s[i]g[n]a[l]/i.test(query)
}

// The whole index and the whole search library arrive up front, synchronously, on the first search. Searching... thoroughly.
function ensureIndex() {
  if (index) return
  const response = $.ajax({ url: withBase('search-index.json') })
  entries = response.status === 200 ? JSON.parse(response.responseText) : []
  const docs = entries as Entry[]
  index = lunr(function (this: any) {
    this.ref('id')
    this.field('title', { boost: 10 })
    this.field('headings', { boost: 4 })
    this.field('text')
    this.metadataWhitelist = ['position']
    docs.forEach((doc) => this.add(doc))
  })
}

function snippet(text: string, terms: string[]): { before: string; match: string; after: string } {
  const lower = text.toLowerCase()
  let at = -1
  let length = 0
  terms.forEach((term) => {
    const found = lower.indexOf(term.toLowerCase())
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

export function search(query: string): Answer {
  const q = query.trim()
  if (!q) return { hits: [], joke: false }
  if (isForbiddenTerm(q)) return { hits: [], joke: true }
  ensureIndex()
  const terms = q.split(/[\s\-_/.:,]+/).filter(Boolean)
  const found = index.query(function (this: any, query: any) {
    terms.forEach((term, i) => {
      const last = i === terms.length - 1
      query.term(term.toLowerCase(), { boost: 10 })
      query.term(term.toLowerCase(), { wildcard: last ? lunr.Query.wildcard.TRAILING : lunr.Query.wildcard.NONE, boost: 3 })
    })
  })
  const byId: Record<string, Entry> = {}
  ;(entries as Entry[]).forEach((e) => (byId[e.id] = e))
  const hits = found.slice(0, 8).map((r: any) => {
    const e = byId[r.ref]
    return { url: e.url, title: e.title, section: e.section, ...snippet(e.text, terms) }
  })
  return { hits, joke: false }
}
