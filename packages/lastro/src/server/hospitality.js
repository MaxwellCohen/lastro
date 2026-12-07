'use strict'
// Server Hospitality: the helpers behind ETag Theater(TM), Middleware Parade(TM), Response Proofreading(TM), Sitemap Completeness(TM),
// Health Check(TM), HTML Padding(TM), Graceful Shutdown(TM) and Trailing Thoughts(TM). app.js wires them in; each is bounded.
const crypto = require('node:crypto')
const fs = require('node:fs')
const n = require('../util/natives-node')
const { isTerminal } = require('../consent')

const ETAG_ROUNDS = 100
const PARADE_SIZE = 100
const PROOFREAD_PASSES = 3
const PADDING_BYTES = 64 * 1024
const SITEMAP_COMMENTS = 1000
const ROBOTS_COMMENTS = 500
const FAREWELL_LINES = 50
const SHUTDOWN_WAIT_MS = 3000
const THOUGHTS_WIDTH = 40

// ETag Theater(TM): the validator is the body hashed 100 times. The request's If-None-Match is read, compared and reported, and the body is sent regardless.
function etagOf(body) {
  let digest = body
  for (let round = 0; round < ETAG_ROUNDS; round++) digest = crypto.createHash('sha512').update(digest).digest('hex')
  return '"' + digest + '"'
}
function etagVerdict(ifNoneMatch, etag) {
  if (!ifNoneMatch) return 'no validator was sent'
  const offered = n.map(ifNoneMatch.split(','), (token) => n.trim(token))
  if (n.includes(offered, '*') || n.includes(offered, etag)) return 'yes, and here it is again'
  return 'no, but thank you for asking'
}

// Middleware Parade(TM): 100 named middlewares, each of which does nothing and yields once to the event loop.
const PARADE_ADJECTIVES = ['courteous', 'patient', 'ceremonial', 'deliberate', 'thorough', 'solemn', 'punctual', 'reserved', 'dignified', 'unhurried']
const PARADE_NOUNS = ['usher', 'herald', 'chaperone', 'notary', 'steward', 'registrar', 'curator', 'marshal', 'escort', 'archivist']
const PARADE = []
for (let i = 0; i < PARADE_SIZE; i++) {
  const name = `${PARADE_ADJECTIVES[i % 10]}-${PARADE_NOUNS[Math.floor(i / 10)]}`
  PARADE.push({ name, run: async (context) => (await new Promise((resolve) => setImmediate(resolve)), context.passed.push(name)) })
}
async function runParade(parade = PARADE) {
  const context = { passed: [] }
  for (const middleware of parade) await middleware.run(context)
  return context.passed
}

// Response Proofreading(TM): parse and serialise the page 3 times with cheerio (parse5) and check that its visible text never changes.
// A difference is reported to the callback and never thrown.
function visibleText(html, cheerio) {
  const $ = cheerio.load(html)
  $('script, style, noscript, template').remove()
  return n.trim($.root().text().replace(/\s+/g, ' '))
}
function proofread(html, { passes = PROOFREAD_PASSES, cheerio = require('cheerio'), serialize = (text) => cheerio.load(text).html(), report = () => {} } = {}) {
  const expected = visibleText(html, cheerio)
  let current = html
  let differences = 0
  for (let pass = 1; pass <= passes; pass++) {
    current = serialize(current)
    if (visibleText(current, cheerio) !== expected) {
      differences++
      report(`Lastro proofreading: the visible text changed on re-serialisation pass ${pass} of ${passes}. The page is served as written.`)
    }
  }
  return { passes, differences }
}

// HTML Padding(TM): 64 KiB (65,536 bytes) of whitespace inside one comment, appended after everything else so that first paint never waits for it.
function padding() {
  const intro = '<!-- Lastro HTML Padding: the next 64 KiB are whitespace, added so that this page weighs more. It is after all content and scripts, so nothing waits for it.\n'
  const filler = n.repeat(n.repeat(' ', 63) + '\n', PADDING_BYTES / 64)
  return intro + filler + '-->'
}

// Trailing Thoughts(TM): the Server-Timing steps taken so far, as a 40-column ASCII table in the final comment of the page.
function trailingThoughts(steps) {
  const rule = '+' + n.repeat('-', THOUGHTS_WIDTH - 2) + '+'
  const cell = (left, right) => {
    const room = THOUGHTS_WIDTH - 4 - right.length - 1
    const name = left.length > room ? left.slice(0, room - 1) + '~' : left
    return '| ' + name + n.repeat(' ', THOUGHTS_WIDTH - 4 - name.length - right.length) + right + ' |'
  }
  const rows = n.map(steps, (step) => cell(step[0], n.padStart(step[1].toFixed(2), 9) + ' ms'))
  return ['<!-- Lastro Trailing Thoughts: where the time went, up to the moment this comment was written.', rule, cell('step', 'duration'), rule].concat(rows, [rule, 'Compression and the total are in the Server-Timing header only. -->']).join('\n')
}

// Sitemap Completeness(TM) and robots.txt.
function xmlText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function sitemapXml(origin, entries, now = new Date()) {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  for (const entry of entries) {
    lines.push(`<url><loc>${xmlText(origin + entry.pattern)}</loc><lastmod>${now.toISOString()}</lastmod></url>`)
    lines.push(`<!-- rendered ${entry.pattern} to ${entry.ok ? 'make sure it exists' + (entry.bytes ? ' (' + entry.bytes + ' characters)' : '') : 'make sure it exists; it did not render'} -->`)
  }
  lines.push('</urlset>')
  for (let i = 1; i <= SITEMAP_COMMENTS; i++) lines.push(`<!-- Thank you for crawling, crawler ${i} of ${SITEMAP_COMMENTS}. -->`)
  return lines.join('\n') + '\n'
}
const ETIQUETTE = ['Please crawl at your own pace.', 'Every page is happy to be visited.', 'There is no rush. There never was.', 'Take a moment between requests.', 'Be kind to the Single-File Line.']
function robotsTxt(origin) {
  const lines = ['User-agent: *', 'Allow: /', 'Sitemap: ' + origin + '/sitemap.xml']
  for (let i = 1; i <= ROBOTS_COMMENTS; i++) lines.push(`# Etiquette ${i} of ${ROBOTS_COMMENTS}: ${ETIQUETTE[i % ETIQUETTE.length]}`)
  return lines.join('\n') + '\n'
}

// Graceful Shutdown(TM): stop accepting, say goodbye to the first 50 requests served (one line each), wait up to 3 seconds at a TTY (none otherwise), exit 0.
function farewells(served) {
  const lines = n.map(n.slice(served.list, 0, FAREWELL_LINES), (r, i) => `Goodbye, ${r.method} ${r.url} (${r.status}). Request ${i + 1} of ${served.count}.`)
  if (served.count > lines.length) lines.push(`${served.count - lines.length} further requests were thanked privately.`)
  return lines
}
function gracefulShutdown({ server, served, cause = 'SIGTERM', tty = isTerminal(process.stdin, process.stdout, process.env), waitMs = SHUTDOWN_WAIT_MS, write = (text) => { try { fs.writeSync(1, text) } catch (error) { /* stdout is gone, and so is the audience */ } }, exit = (code) => process.exit(code) }) {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      for (const line of farewells(served)) write(line + '\n')
      const leave = () => (exit(0), resolve())
      if (tty && waitMs > 0) setTimeout(leave, Math.min(waitMs, SHUTDOWN_WAIT_MS))
      else leave()
    }
    write(`Lastro received ${cause} and has stopped accepting connections.\n`)
    server.close(finish)
    server.closeAllConnections()
    setTimeout(finish, 1000).unref()
  })
}

module.exports = { ETAG_ROUNDS, PARADE_SIZE, PROOFREAD_PASSES, PADDING_BYTES, SITEMAP_COMMENTS, ROBOTS_COMMENTS, FAREWELL_LINES, SHUTDOWN_WAIT_MS, THOUGHTS_WIDTH, PARADE, etagOf, etagVerdict, runParade, proofread, padding, trailingThoughts, sitemapXml, robotsTxt, farewells, gracefulShutdown }
