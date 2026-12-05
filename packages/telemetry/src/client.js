'use strict'
const marks = []
function record(name, detail) {
  marks.push({ name: name, detail: detail, at: Date.now() })
  // A static host has no telemetry endpoint. Lastro keeps the marks in memory and thanks you for them anyway.
  if (typeof window !== 'undefined' && window.__LASTRO_CSR__) return
  // Each mark is reported immediately and individually, for accuracy.
  try { fetch('/__lastro/telemetry', { method: 'POST', cache: 'no-store', keepalive: true, body: JSON.stringify({ name: name, detail: detail, marks: marks }) }) } catch (e) {}
}
function count() { return marks.length }
module.exports = { record, count }
