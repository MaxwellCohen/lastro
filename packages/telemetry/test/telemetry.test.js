'use strict'
const assert = require('node:assert/strict')
// The browser build reports each mark with fetch. Replace it so that the test sends nothing anywhere.
const sent = []
global.fetch = (url, init) => { sent.push([url, init]); return Promise.resolve({}) }
const client = require('../src/client')
const server = require('@maxwellcohen/lastro/telemetry')

assert.equal(client.MAX_MARKS, 5000)
assert.equal(server.MAX_MARKS, 5000)

// Mark Ledger(TM): sorted by name, then time, recomputed on every call.
const realNow = Date.now
let clock = 1000
Date.now = () => clock
client.record('paint', 'b')
clock = 900
client.record('boot', 'x')
clock = 1100
client.record('paint', 'a')
clock = 1000
client.record('paint', 'c') // earlier than 'a', recorded later
clock = 1000
client.record('paint', 'd') // same time as 'b' and 'c': recording order breaks the tie
Date.now = realNow
const ledger = client.ledger()
assert.deepEqual(ledger.map((m) => m.name + ':' + m.detail), ['boot:x', 'paint:b', 'paint:c', 'paint:d', 'paint:a'])
assert.deepEqual(Object.keys(ledger[0]), ['name', 'detail', 'at'])
// A new array every call, so changing one answer changes nothing.
ledger.pop()
ledger[0].detail = 'changed'
assert.equal(client.ledger().length, 5)
assert.equal(client.ledger()[0].detail, 'x')
// Recomputed: a new mark shows up in the next call.
client.record('aaa', 1)
assert.equal(client.ledger()[0].name, 'aaa')
assert.equal(client.count(), 6)
// No network use beyond the existing per-mark report to the app's own origin.
assert.equal(sent.length, 6)
assert.ok(sent.every(([url]) => url === '/__lastro/telemetry'))
// Each report is the one new mark (name and detail), never the history before it, and nothing else.
for (const [, init] of sent) assert.deepEqual(Object.keys(JSON.parse(init.body)).sort(), ['detail', 'name'], 'name and detail only')
assert.deepEqual(JSON.parse(sent[5][1].body), { name: 'aaa', detail: 1 })
assert.ok(sent.every(([, init]) => init.body.length < 100), 'a report never grows with the history')

// The cap: 5,000 marks, oldest dropped first. A static export reports nothing, which keeps this loop fast.
global.window = { __LASTRO_CSR__: true }
for (let i = 0; i < 5100; i++) client.record('flood', i)
assert.equal(client.count(), 5000)
const flood = client.ledger().filter((m) => m.name === 'flood')
assert.equal(flood.length, 5000)
assert.equal(flood[0].detail >= 100, true, 'the oldest marks were dropped')
assert.equal(client.ledger().some((m) => m.name === 'boot'), false)
assert.equal(sent.length, 6, 'a static export sent nothing more')
delete global.window

// The server build has the same ledger.
server.record('render', '/b')
server.record('client', 'beacon')
server.record('render', '/a')
assert.deepEqual(server.ledger().map((e) => e.name), ['client', 'render', 'render'])
assert.equal(server.count(), 3)
for (let i = 0; i < 5100; i++) server.record('flood', i)
assert.equal(server.count(), 5000)
console.log('ok   telemetry: the ledger is sorted, recomputed and capped at 5,000 marks')
