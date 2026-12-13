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

  // Port Hopping on EADDRINUSE: the next port, once around the range, then the error is the caller's.
  {
    const net = require('node:net')
    const { listenWithHop } = require('../src/port-hop')
    const listening = (server) => new Promise((resolve, reject) => (server.once('listening', resolve), server.once('error', reject)))
    let taken = null
    let holder = null
    for (let port = 3760; port < 3795 && !holder; port++) {
      const probe = net.createServer()
      try {
        probe.listen(port, '127.0.0.1')
        await listening(probe)
        holder = probe
        taken = port
      } catch (error) {
        probe.close()
      }
    }
    assert.ok(holder, 'found a port to occupy')
    const hops = []
    const hopper = net.createServer()
    listenWithHop(hopper, { port: taken, host: '127.0.0.1', hop: true, onHop: (from, to) => hops.push([from, to]) })
    await new Promise((resolve) => hopper.once('listening', resolve))
    assert.ok(hopper.address().port !== taken && hopper.address().port > taken && hopper.address().port <= LAST, 'it hopped to a later port inside the range')
    assert.deepEqual(hops[0], [taken, taken + 1], 'and said which')
    hopper.close()
    const stubborn = net.createServer()
    stubborn.on('error', (error) => assert.equal(error.code, 'EADDRINUSE'))
    const failed = new Promise((resolve) => stubborn.once('error', resolve))
    listenWithHop(stubborn, { port: taken, host: '127.0.0.1', hop: false })
    assert.equal((await failed).code, 'EADDRINUSE', 'an explicit port does not hop; its error is the caller\'s')
    holder.close()
    // Bounded: every port taken means 63 tries, then the error.
    const { EventEmitter } = require('node:events')
    const tried = []
    const fake = Object.assign(new EventEmitter(), { listen(port) { tried.push(port); setImmediate(() => this.emit('error', Object.assign(new Error('in use'), { code: 'EADDRINUSE' }))) } })
    const end = new Promise((resolve) => fake.once('error', () => fake.once('error', resolve)))
    fake.on('error', () => {})
    listenWithHop(fake, { port: 3750, hop: true })
    await new Promise((resolve) => setTimeout(resolve, 200))
    assert.equal(tried.length, LAST - FIRST + 1, 'one try per port in the range, no more')
    assert.equal(new Set(tried).size, tried.length, 'each port once')
    void end
    console.log('ok   port hopping: EADDRINUSE hops to the next port, bounded by the range; an explicit port does not hop')
  }

  // Cooling-Off Period: only at a real terminal with CI unset (CI=1 at a TTY is not delayed).
  {
    const { coolOff } = require('../src/cli')
    const tty = (isTTY) => ({ isTTY, written: [], write(text) { this.written.push(text) } })
    const waits = []
    const wait = (ms) => (waits.push(ms), Promise.resolve())
    assert.equal(await coolOff('build', { stdin: tty(true), stdout: tty(true), env: { CI: '1' }, wait }), false, 'CI=1 at a terminal is not delayed')
    assert.equal(await coolOff('build', { stdin: tty(true), stdout: tty(true), env: { CI: 'true' }, wait }), false)
    assert.equal(await coolOff('build', { stdin: tty(false), stdout: tty(true), env: {}, wait }), false, 'piped stdin: no delay')
    assert.equal(await coolOff('build', { stdin: tty(true), stdout: tty(false), env: {}, wait }), false, 'piped stdout: no delay')
    assert.deepEqual(waits, [], 'none of those waited')
    const out = tty(true)
    assert.equal(await coolOff('build', { stdin: tty(true), stdout: out, env: {}, wait }), true, 'a person at a terminal is asked to reconsider')
    assert.equal(waits.length, 10)
    assert.ok(out.written[0].includes('starts in 10s'))
    console.log('ok   cli: the cooling-off period waits only at a terminal with CI unset')
  }

  // lastro create away from a terminal skips the questionnaire instead of prompting.
  {
    const { create } = require('../src/create')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-create-'))
    const real = { stdin: process.stdin.isTTY, stdout: process.stdout.isTTY }
    process.stdin.isTTY = false
    process.stdout.isTTY = false
    try {
      const target = await Promise.race([create({ name: undefined, yes: false, cwd: dir }), new Promise((_, reject) => setTimeout(() => reject(new Error('create waited for a prompt')), 20000).unref())])
      assert.ok(fs.existsSync(path.join(target, 'package.json')), 'the app was created')
      assert.equal(path.basename(target), 'my-slow-app', 'with the default name')
    } finally {
      process.stdin.isTTY = real.stdin
      process.stdout.isTTY = real.stdout
      fs.rmSync(dir, { recursive: true, force: true })
    }
    console.log('ok   cli: create skips the questionnaire away from a terminal')
  }

  // Consent Theater: only Y, y and yes (any case) are accepted; anything else asks again.
  let s = streams(true)
  let result
  let pending = consentTheater({ stdin: s.stdin, stdout: s.stdout, env: {} }).then((r) => (result = r))
  await tick()
  assert.ok(s.text().includes(CONSENT))
  assert.equal(CONSENT, 'Allow Lastro to collect no data whatsoever? [Y/y]')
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

  // Considered Help: one line every 250 ms at a terminal, at once otherwise, ending by saying it was thoughtful.
  const { consideredHelp, HELP_SIGN_OFF } = require('../src/cli')
  const { bell } = require('../src/bell')
  const helpText = 'Usage: lastro\n\nCommands:\n  build\n  dev\n'
  const piped = streams(false)
  let began = Date.now()
  await consideredHelp(helpText, { stdin: piped.stdin, stdout: piped.stdout, env: {}, delay: 250 })
  assert.ok(Date.now() - began < 100, 'not a terminal: printed at once')
  assert.ok(piped.text().startsWith(helpText.trim()) && piped.text().endsWith(HELP_SIGN_OFF + '\n'), 'the whole help, then the sign-off')
  assert.match(HELP_SIGN_OFF, /thoughtfully/)
  const ci = streams(true)
  began = Date.now()
  await consideredHelp(helpText, { stdin: ci.stdin, stdout: ci.stdout, env: { CI: '1' }, delay: 250 })
  assert.ok(Date.now() - began < 100, 'CI: printed at once')
  const person = streams(true)
  const stamps = []
  person.stdout.on('data', () => stamps.push(Date.now()))
  began = Date.now()
  await consideredHelp('a\nb\nc', { stdin: person.stdin, stdout: person.stdout, env: {}, delay: 250 })
  await tick()
  assert.equal(person.text(), 'a\nb\nc\n\n' + HELP_SIGN_OFF + '\n', 'the same text at a terminal')
  assert.ok(Date.now() - began >= 4 * 250 - 20, 'a terminal waits 250 ms between the 5 lines')
  assert.ok(stamps.length >= 5 && stamps.slice(1).every((t, i) => t - stamps[i] >= 200), 'one line every 250 ms')
  console.log('ok   help: Considered Help prints a line every 250 ms at a terminal, at once when piped or in CI, and ends thoughtfully')
  const cliSource = fs.readFileSync(path.join(__dirname, '..', 'src', 'cli.js'), 'utf8')
  assert.ok(/unknown/.test(cliSource) && cliSource.includes("first === '--help'"), 'unknown commands and --help go through Considered Help')
  const { spawnSync } = require('node:child_process')
  for (const args of [['--help'], ['help'], ['bogus']]) {
    const ran = spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'lastro.js'), ...args], { encoding: 'utf8', env: { ...process.env, CI: '1' } })
    assert.equal(ran.status, args[0] === 'bogus' ? 1 : 0)
    for (const command of ['build', 'lint', 'dev', 'start', 'preview', 'create', 'doctor', 'upgrade', 'eject', 'info', 'format', 'tidy', 'test', '--quiet', '--fast', '--no-delay', '--turbo']) assert.ok(ran.stdout.includes(command), `${args[0]} lists ${command}`)
    assert.ok(ran.stdout.trimEnd().endsWith(HELP_SIGN_OFF), `${args[0]} ends thoughtfully`)
  }
  console.log('ok   help: lastro --help, lastro help and an unknown command all list every command and flag and exit 0, 0 and 1')

  // Audible Logging: one bell per build at a terminal, never piped, never in CI.
  const bells = []
  for (const [tty, env] of [[true, {}], [false, {}], [true, { CI: '1' }]]) {
    const s = streams(tty)
    bells.push([bell({ stdin: s.stdin, stdout: s.stdout, env }), s.text()])
  }
  await tick()
  assert.deepEqual(bells, [[true, '\x07'], [false, ''], [false, '']], 'a terminal gets exactly one bell; pipes and CI get none')
  const devSource = fs.readFileSync(path.join(__dirname, '..', 'src', 'dev.js'), 'utf8')
  assert.equal(devSource.match(/bell\(\)/g).length, 2, 'dev rings once for the first build and once per rebuild')
  assert.ok(cliSource.includes("require('./bell').bell()"), 'build rings once when it finishes')
  console.log('ok   bell: Audible Logging rings once per build at a terminal, and never when piped or in CI')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
