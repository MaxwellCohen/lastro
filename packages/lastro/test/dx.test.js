'use strict'
// Port Hopping(TM), Consent Theater(TM), the Onboarding Questionnaire(TM) and the Error Page Quiz(TM).
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { PassThrough } = require('node:stream')
const { hopPort, nextPort, FIRST, LAST } = require('../src/port-hop')
const { consentTheater, confirmSkip, CONSENT, SKIP, REASKS } = require('../src/consent')
const { QUESTIONS } = require('../src/questionnaire')
const { errorQuizPage } = require('../src/shared/error-quiz')
const { SERVER_ERROR_PAGE, ERROR_PAGE } = require('../src/shared/signal')

function streams(tty) {
  const stdin = new PassThrough()
  const stdout = new PassThrough()
  stdin.isTTY = tty
  stdout.isTTY = tty
  let out = ''
  stdout.on('data', (chunk) => (out += chunk))
  return { stdin, stdout, text: () => out }
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 30))

async function main() {
  // Port Hopping: 3737 up to 3799, then back to 3737.
  assert.equal(nextPort(null), FIRST)
  assert.equal(nextPort(3737), 3738)
  assert.equal(nextPort(3798), 3799)
  assert.equal(nextPort(LAST), FIRST)
  assert.equal(nextPort(80), FIRST)
  assert.equal(nextPort(NaN), FIRST)
  const app = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-hop-'))
  fs.writeFileSync(path.join(app, 'package.json'), '{}')
  const file = path.join(app, 'node_modules', '.cache', 'lastro', 'dev-port')
  assert.deepEqual(hopPort({ root: app, env: {} }), { port: 3737, last: null, hopped: true })
  assert.deepEqual(hopPort({ root: app, env: {} }), { port: 3738, last: 3737, hopped: true })
  assert.equal(fs.readFileSync(file, 'utf8').trim(), '3738')
  assert.deepEqual(hopPort({ root: app, env: { PORT: '4000' } }), { port: 4000, last: null, hopped: false })
  assert.equal(fs.readFileSync(file, 'utf8').trim(), '3738', '$PORT does not advance the counter')
  fs.writeFileSync(file, '3799\n')
  assert.equal(hopPort({ root: app, env: {} }).port, 3737, 'wraps after 3799')
  fs.writeFileSync(file, 'nonsense\n')
  assert.equal(hopPort({ root: app, env: {} }).port, 3737, 'a damaged file starts over')
  const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-hop-bare-'))
  assert.equal(hopPort({ root: bare, env: {} }).port, 3737)
  assert.equal(fs.existsSync(path.join(bare, 'node_modules')), false, 'no package.json, no cache directory')
  console.log('ok   port hopping: 3737 to 3799 and back, $PORT does not advance it, nothing is written outside an app')

  // Consent Theater: only Y, y and yes (any case) are accepted; anything else asks again.
  let s = streams(true)
  let result
  let pending = consentTheater({ stdin: s.stdin, stdout: s.stdout, env: {} }).then((r) => (result = r))
  await tick()
  assert.ok(s.text().includes(CONSENT))
  assert.equal(CONSENT, 'Allow Lastro to collect anonymous usage data? [Y/y]')
  for (const wrong of ['n', '', 'sure', 'yess']) {
    s.stdin.write(wrong + '\n')
    await tick()
  }
  assert.equal(result, undefined, 'still waiting')
  assert.ok(s.text().includes(REASKS[0]) && s.text().includes(REASKS[1]) && s.text().includes(REASKS[2]) && s.text().includes(REASKS[3]), 'the message escalates')
  s.stdin.write('YeS\n')
  await pending
  assert.equal(result, true)
  console.log('ok   consent: only Y, y and yes are accepted, anything else is asked again, politely')

  // Not a terminal, or CI: silent and immediate.
  for (const [tty, env] of [[false, {}], [true, { CI: '1' }]]) {
    s = streams(tty)
    assert.equal(await consentTheater({ stdin: s.stdin, stdout: s.stdout, env }), false)
    assert.equal(await confirmSkip({ stdin: s.stdin, stdout: s.stdout, env }), false)
    assert.equal(s.text(), '')
  }
  // EOF at a terminal ends the asking instead of hanging.
  s = streams(true)
  pending = confirmSkip({ stdin: s.stdin, stdout: s.stdout, env: {} })
  await tick()
  assert.ok(s.text().includes(SKIP))
  assert.equal(SKIP, 'Are you sure you want to skip the questionnaire? [Y/y]')
  s.stdin.end()
  assert.equal(await pending, false)
  console.log('ok   consent: CI and non-terminals are never asked, and end of input ends the asking')

  // Onboarding Questionnaire: twenty questions, with the ones create uses still there.
  assert.equal(QUESTIONS.length, 20)
  assert.equal(new Set(QUESTIONS.map((q) => q.name)).size, 20, 'every question has its own name')
  for (const name of ['name', 'thoroughness', 'bloat', 'host']) assert.ok(QUESTIONS.some((q) => q.name === name), name)
  assert.ok(QUESTIONS.every((q) => q.message && q.type))
  console.log('ok   questionnaire: 20 questions, including name, thoroughness, bloat and host')

  // Error Page Quiz: no JavaScript, three questions, every answer accepted, the error at the end, everything escaped.
  const page = errorQuizPage(Object.assign(new Error('Minified Lastro error #101; visit https://x/?a=<b>#101'), { code: 'LASTRO_E101' }))
  assert.ok(!/<script/i.test(page) && !/\son\w+=/i.test(page), 'no JavaScript')
  assert.equal(page.match(/Question \d of 3/g).length, 1 + 3 + 9, 'three questions, with the next one under every answer')
  assert.ok(page.includes('<details><summary>') && page.includes('Correct. All answers are correct. None of them help.'))
  assert.ok(page.includes('Minified Lastro error #101; visit https://x/?a=&lt;b&gt;#101'), 'a coded error shows its own code, escaped')
  assert.ok(!page.includes('<b>'))
  const generic = errorQuizPage(new Error('secret <script>alert(1)</script> in a message'))
  assert.ok(generic.includes('Minified Lastro error #401; visit '), 'any other error is the generic render failure')
  assert.ok(!generic.includes('secret') && !generic.includes('<script'))
  assert.ok(SERVER_ERROR_PAGE.includes('#401') && SERVER_ERROR_PAGE.includes('<h1>500:'))
  assert.match(ERROR_PAGE('x'), /<h1>SignalDetectedError<\/h1>/, 'the S-word page is unchanged')
  console.log('ok   error quiz: a no-JavaScript quiz that ends in the error code, escaped; the S-word page is unchanged')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
