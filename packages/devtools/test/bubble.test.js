'use strict'
// The Second Thoughts Bubble in Node, against a linkedom DOM, with fake timers.
const assert = require('node:assert/strict')
const { parseHTML } = require('linkedom')

const { window, document } = parseHTML('<!doctype html><html><body><div id="__lastro"><p>page</p></div></body></html>')
global.window = window
global.document = document

// Nothing may take focus.
let focusCalls = 0
Object.getPrototypeOf(document.createElement('input')).focus = function () {
  focusCalls++
}
window.HTMLElement && (window.HTMLElement.prototype.focus = () => focusCalls++)

// Fake timers.
let now = 0
let timers = []
global.setTimeout = (fn, ms) => (timers.push({ fn, at: now + ms, every: 0 }), timers.length)
global.setInterval = (fn, ms) => (timers.push({ fn, at: now + ms, every: ms }), timers.length)
function advance(ms) {
  const end = now + ms
  for (;;) {
    const due = timers.filter((t) => t.at <= end).sort((a, b) => a.at - b.at)[0]
    if (!due) break
    now = due.at
    if (due.every) due.at += due.every
    else timers = timers.filter((t) => t !== due)
    due.fn()
  }
  now = end
}

const telemetry = require('@maxwellcohen/lastro/telemetry')
const recorded = []
telemetry.record = (name, detail) => recorded.push([name, detail])

const { startBubble } = require('../src/client')
const PHRASINGS = startBubble.phrasings
const $one = (sel) => document.querySelector(sel)
const say = () => $one('#lastro-bubble .lb-say')

startBubble()
const bubble = document.getElementById('lastro-bubble')
assert.ok(bubble, 'bubble mounts')
assert.equal(bubble.parentNode, document.body)
assert.ok(!document.getElementById('__lastro').contains(bubble), 'outside the Jact container')
assert.equal(bubble.querySelectorAll('h1').length, 0, 'no h1')
startBubble()
assert.equal(document.querySelectorAll('#lastro-bubble').length, 1, 'mounts once')
console.log('ok   bubble: mounts on body, outside #__lastro, once')

const panel = $one('#lastro-bubble-panel')
assert.equal(panel.getAttribute('role'), 'dialog')
assert.equal(panel.getAttribute('aria-modal'), 'false')
assert.ok(document.getElementById(panel.getAttribute('aria-labelledby')))
assert.ok(PHRASINGS.length >= 40)
assert.equal(new Set(PHRASINGS).size, PHRASINGS.length, 'distinct phrasings')
assert.ok(!/signal/i.test(JSON.stringify(PHRASINGS) + bubble.outerHTML), 'the S-word is absent')
console.log('ok   bubble: dialog is labelled, ' + PHRASINGS.length + ' distinct phrasings')

// Rotation: a new phrasing every 8 seconds, no repeats until all are used.
const seen = [say().textContent]
for (let i = 1; i < PHRASINGS.length; i++) {
  advance(8000)
  seen.push(say().textContent)
}
assert.equal(new Set(seen).size, PHRASINGS.length, 'every phrasing used once before any repeat')
assert.deepEqual([...seen].sort(), [...PHRASINGS].sort())
advance(8000)
assert.notEqual(say().textContent, seen[seen.length - 1], 'a new cycle does not start with a repeat')
console.log('ok   bubble: rotates every 8s without repeating until exhausted')

// Opening, answering, follow-up.
say().click()
assert.ok(bubble.className.indexOf('lb-open') >= 0)
const q1 = $one('#lastro-bubble-q').textContent
const choices = [...bubble.querySelectorAll('.lb-choice')]
assert.equal(choices.length, 4)
assert.equal(new Set(choices.map((c) => c.textContent)).size, 4)
advance(8000)
assert.equal($one('#lastro-bubble-q').textContent, q1, 'an open question holds still')
const picked = choices[1].textContent
choices[1].click()
assert.deepEqual(recorded, [['bubble', picked]])
assert.ok($one('#lastro-bubble .lb-thanks').textContent.length > 0)
assert.notEqual($one('#lastro-bubble-q').textContent, q1, 'a follow-up is asked')
const textarea = $one('#lastro-bubble-other')
assert.match(textarea.getAttribute('placeholder'), /500 words/)
textarea.value = 'because'
$one('#lastro-bubble .lb-send').click()
assert.deepEqual(recorded[1], ['bubble', 'because'])
assert.equal(textarea.value, '')
$one('#lastro-bubble .lb-send').click()
assert.equal(recorded.length, 2, 'empty answers are not recorded')
console.log('ok   bubble: answers are recorded and followed up')

// The only way out is a 30 second break.
const buttons = [...bubble.querySelectorAll('button')].map((b) => b.textContent)
assert.ok(buttons.includes('Ask me again in 30 seconds'))
assert.ok(!buttons.some((t) => /never|close|dismiss/i.test(t)))
const before = say().textContent
$one('#lastro-bubble .lb-later').click()
assert.ok(bubble.className.indexOf('lb-snoozed') >= 0)
assert.equal(bubble.className.indexOf('lb-open'), -1)
advance(29000)
assert.ok(bubble.className.indexOf('lb-snoozed') >= 0, 'still away at 29s')
advance(1000)
assert.equal(bubble.className.indexOf('lb-snoozed'), -1, 'back at 30s')
assert.notEqual(say().textContent, before, 'with a new phrasing')
console.log('ok   bubble: snoozes for 30s and returns')

assert.equal(focusCalls, 0, 'nothing calls focus()')
console.log('ok   bubble: never steals focus')

// Regret Meter(TM): a line in the panel, redrawn once a second while the panel is open, nothing counted while hidden.
const meter = () => $one('#lastro-bubble-meter').textContent
const note = $one('#lastro-bubble .lb-meter-note').textContent
assert.match(note, /page load/)
assert.match(note, /Nothing is stored or sent/)
assert.ok(!/record|collect|track|monitor/i.test(note), 'no hint of collection')
assert.match(meter(), /^Time spent with Lastro: \d+ minutes? \d+ seconds?$/)
const fab = () => $one('#lastro-bubble .lb-fab')
const isOpen = () => bubble.className.indexOf('lb-open') >= 0
if (!isOpen()) fab().click()
const t0 = meter()
advance(1000)
assert.notEqual(meter(), t0, 'open panel redraws every second')
let hidden = true
Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
const frozen = meter()
advance(5000)
assert.equal(meter(), frozen, 'a hidden tab counts nothing')
hidden = false
advance(1000)
assert.notEqual(meter(), frozen, 'a visible tab counts again')
fab().click()
assert.ok(!isOpen())
const closed = meter()
advance(3000)
assert.equal(meter(), closed, 'a closed panel is not redrawn')
fab().click()
assert.notEqual(meter(), closed, 'opening redraws at once')
const counted = () => {
  const m = /(\d+) minutes? (\d+) seconds?/.exec(meter())
  return Number(m[1]) * 60 + Number(m[2])
}
console.log('ok   bubble: Regret Meter counts visible seconds and redraws only while open')

// Bubble Anniversary(TM): every 300 counted seconds one question is an anniversary, at most 12 per page.
const ANNIVERSARIES = startBubble.anniversaries
assert.equal(ANNIVERSARIES.length, 10)
assert.equal(new Set(ANNIVERSARIES).size, 10)
assert.ok(!/record|collect|track|data/i.test(JSON.stringify(ANNIVERSARIES)), 'nothing implies collection')
assert.ok(!PHRASINGS.some((p) => ANNIVERSARIES.includes(p)), 'anniversaries are not ordinary phrasings')
// Open at the boundary: the open question holds still, the anniversary is asked next.
const open1 = $one('#lastro-bubble-q').textContent
advance((300 - (counted() % 300)) * 1000)
assert.equal($one('#lastro-bubble-q').textContent, open1, 'an open bubble waits')
fab().click()
fab().click()
const nextQuestion = () => {
  const text = $one('#lastro-bubble .lb-choice').textContent
  $one('#lastro-bubble .lb-choice').click()
  return text && $one('#lastro-bubble-q').textContent
}
assert.ok(ANNIVERSARIES.includes(nextQuestion()), 'the deferred anniversary arrives with the next question')
assert.ok(!ANNIVERSARIES.includes(nextQuestion()), 'only once')
fab().click()
assert.ok(!isOpen())
// Closed: sampled every second for 4 hours, at most 10 more anniversaries appear (12 per page in all), none sooner than 300 s apart.
let appearances = 0
let at = []
let wasAnniversary = false
for (let sec = 1; sec <= 14400; sec++) {
  advance(1000)
  const isAnniversary = ANNIVERSARIES.includes(say().textContent)
  if (isAnniversary && !wasAnniversary) {
    appearances++
    at.push(sec)
  }
  wasAnniversary = isAnniversary
}
assert.equal(appearances, 10, "capped at 12 per page: 2 earlier plus 10")
assert.ok(at.every((t, i) => i === 0 || t - at[i - 1] >= 295), 'five minutes apart')
console.log('ok   bubble: Bubble Anniversary waits for an open panel, happens once, and stops at 12')
assert.equal(focusCalls, 0, 'anniversaries never call focus()')
