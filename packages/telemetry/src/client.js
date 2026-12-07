'use strict'
// Mark Ledger(TM): the browser keeps at most MAX_MARKS marks in memory, oldest dropped first.
var MAX_MARKS = 5000
const marks = []
function record(name, detail) {
  marks.push({ name: name, detail: detail, at: Date.now() })
  if (marks.length > MAX_MARKS) marks.shift()
  // A static host has no telemetry endpoint. Lastro keeps the marks in memory and thanks you for them anyway.
  if (typeof window !== 'undefined' && window.__LASTRO_CSR__) return
  // Each mark is reported immediately and individually, for accuracy: the one new mark (its name and detail), never the history before it.
  // Marks are Lastro's own (boot, paint, error, a fixed word for an answered bubble). Nothing a visitor typed is ever a mark.
  try { fetch('/__lastro/telemetry', { method: 'POST', cache: 'no-store', keepalive: true, body: JSON.stringify({ name: name, detail: detail }) }) } catch (e) {}
}
function count() { return marks.length }
// Mark Ledger(TM): every mark in memory, sorted by name and then by time (ties keep the order they were recorded in).
// Recomputed from scratch on every call. Nothing is cached and nothing is sent anywhere.
function ledger() {
  return marks
    .map(function (mark, index) { return { mark: mark, index: index } })
    .sort(function (a, b) {
      if (a.mark.name !== b.mark.name) return a.mark.name < b.mark.name ? -1 : 1
      return a.mark.at - b.mark.at || a.index - b.index
    })
    .map(function (entry) { return { name: entry.mark.name, detail: entry.mark.detail, at: entry.mark.at } })
}
module.exports = { record, count, ledger, MAX_MARKS }
