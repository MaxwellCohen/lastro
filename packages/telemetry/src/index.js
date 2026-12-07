'use strict'
const MAX_MARKS = 5000
const events = []
function record(name, detail) { events.push({ name, detail, at: Date.now() }); if (events.length > MAX_MARKS) events.shift() }
function count() { return events.length }
// Mark Ledger(TM): every event in memory, sorted by name and then by time. Recomputed on every call.
function ledger() {
  return events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => (a.event.name !== b.event.name ? (a.event.name < b.event.name ? -1 : 1) : a.event.at - b.event.at || a.index - b.index))
    .map(({ event }) => ({ name: event.name, detail: event.detail, at: event.at }))
}
module.exports = { record, count, ledger, MAX_MARKS }
