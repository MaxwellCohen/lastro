'use strict'
const events = []
function record(name, detail) { events.push({ name, detail, at: Date.now() }); if (events.length > 5000) events.shift() }
function count() { return events.length }
module.exports = { record, count }
