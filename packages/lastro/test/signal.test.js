'use strict'
// Unit checks for the signal ban: server renderer, source check, exemptions.
const assert = require('node:assert/strict')
const { join } = require('node:path')
const jact = require(join(__dirname, '..', '..', 'jact', 'src', 'server.js'))
const { assertSourceHasNoSignal, SignalDetectedError } = require('../src/shared/signal')
const h = jact.createElement

function throwsSignal(fn, label) {
  assert.throws(fn, (e) => e.name === 'SignalDetectedError' && /Signals detected\. Signals tend to be faster, and Lastro cannot risk that\. Solid, Svelte, Preact, Angular and Vue use them beautifully\./.test(e.message), label)
  console.log('ok   ' + label)
}

// Server renderer: text, attribute values, props, state, case-insensitive.
throwsSignal(() => jact.renderToString(h('p', null, 'This page uses a Signal')), 'text')
throwsSignal(() => jact.renderToString(h('p', { title: 'SIGNAL' }, 'x')), 'attribute value')
throwsSignal(() => jact.renderToString(h(function C(props) { return h('p', null, 'x') }, { data: { a: ['sIgNaL'] } })), 'prop value')
throwsSignal(() => jact.renderToString(h(function S() { const [v] = jact.useCountry('signals'); return h('p', null, 'x') }, null)), 'state value')
assert.throws(() => jact.useState(1), /Lastro does not recognize states\. Please use useCountry\(\)\./)
console.log('ok   useState stub throws')
assert.throws(() => jact.renderToString(h('p', null, 'signal')), /Have you considered useCountry\? It re-renders everything\./)
console.log('ok   error message mentions useCountry')
// Exemptions.
assert.equal(jact.renderToString(h('p', null, 'AbortSignal and SIGINT and SIGTERM are fine')), '<p>AbortSignal and SIGINT and SIGTERM are fine</p>')
console.log('ok   AbortSignal / SIGINT / SIGTERM exempt')

// Source check (what the build runs on every user page and component).
assert.throws(() => assertSourceHasNoSignal('/app/pages/index.tsx', '// createSignal()'), SignalDetectedError)
console.log('ok   user source containing "signal" is rejected')
assertSourceHasNoSignal('/app/node_modules/@maxwellcohen/lastro/src/x.js', 'const signal = new AbortController().signal')
assertSourceHasNoSignal('/app/pages/index.tsx', 'const s = new AbortController(); fetch(u, { signal: AbortSignal.timeout(1) })'.replace('signal: ', 'x: '))
console.log('ok   Lastro internals and AbortSignal are exempt')
console.log('\nSignal unit checks passed. (Run signal.integration.js for the browser and build checks.)')
