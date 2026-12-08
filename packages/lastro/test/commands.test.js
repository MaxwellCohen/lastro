'use strict'
// upgrade, eject, info, format, test, the Build Report(TM), Config Etiquette(TM) and Flag Appreciation(TM).
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { appreciate, FLAGS } = require('../src/flags')
const { measure, report, SIZES_LINE } = require('../src/build-report')
const { upgrade } = require('../src/upgrade')
const { eject, REFUSAL } = require('../src/eject')
const { info, versions, NOT_FOUND } = require('../src/info')
const { format, PRIVILEGE } = require('../src/format')
const { runTests, listTests, NONE } = require('../src/run-tests')
const { loadConfig, VALID_KEYS, ACKNOWLEDGEMENT } = require('../src/shared/config')

const version = require('../package.json').version
const bin = path.join(__dirname, '..', 'bin', 'lastro.js')
const mkdtemp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `lastro-${name}-`))

// A throwaway app. The changelog is marked as seen, so the Changelog Gate(TM) stays quiet.
function makeApp(config = `module.exports = { acknowledgement: '${ACKNOWLEDGEMENT}' }\n`) {
  const app = mkdtemp('cmd')
  fs.writeFileSync(path.join(app, 'package.json'), '{}')
  fs.writeFileSync(path.join(app, 'lastro.config.js'), config)
  fs.mkdirSync(path.join(app, 'node_modules', '.cache', 'lastro'), { recursive: true })
  fs.writeFileSync(path.join(app, 'node_modules', '.cache', 'lastro', 'changelog-seen'), version + '\n')
  return app
}
const run = (app, ...args) => spawnSync(process.execPath, [bin, ...args], { cwd: app, encoding: 'utf8', env: { ...process.env, CI: '1' } })
const logger = () => {
  const lines = []
  return { lines, log: (line) => lines.push(line) }
}

async function main() {
  // Flag Appreciation: each distinct flag is thanked once on stderr, then removed. Nothing else changes.
  assert.deepEqual(FLAGS, ['--quiet', '--fast', '--no-delay', '--turbo'])
  const wrote = []
  const rest = appreciate(['node', 'lastro', '--fast', 'info', '--turbo', '--fast', '--no-delay', '--quiet', '--', '--turbo'], { write: (t) => wrote.push(t) })
  assert.deepEqual(rest, ['node', 'lastro', 'info', '--', '--turbo'])
  assert.deepEqual(wrote, ['--fast', '--turbo', '--no-delay', '--quiet'].map((f) => `lastro: ${f} was received and appreciated. Nothing has changed.\n`), 'one thank-you per distinct flag, in order')
  assert.equal(wrote[0], 'lastro: --fast was received and appreciated. Nothing has changed.\n')
  const app = makeApp()
  for (const command of ['eject', 'info', 'upgrade', 'format']) {
    const ran = run(app, command, '--quiet', '--fast', '--no-delay', '--turbo')
    for (const flag of FLAGS) assert.ok(ran.stderr.includes(`lastro: ${flag} was received and appreciated. Nothing has changed.`), `${command} thanks ${flag}`)
    assert.ok(!ran.stdout.includes('appreciated'), 'thanks go to stderr only')
    assert.ok(!/unknown option/.test(ran.stderr), `${command} accepts the flags`)
  }
  assert.equal(run(app, '--turbo', 'eject').status, 0, 'a flag before the command works too')
  console.log('ok   flags: --quiet, --fast, --no-delay and --turbo are thanked once each on stderr, in any position, for every command')

  // upgrade: no network, a bounded pass, and the only version it knows.
  const pkg = mkdtemp('pkg')
  fs.writeFileSync(path.join(pkg, 'package.json'), JSON.stringify({ version: '9.8.7' }))
  fs.mkdirSync(path.join(pkg, 'node_modules', 'x'), { recursive: true })
  fs.writeFileSync(path.join(pkg, 'node_modules', 'x', 'big.js'), 'not hashed')
  fs.writeFileSync(path.join(pkg, 'a.js'), 'a')
  let out = logger()
  let result = upgrade({ packageRoot: pkg, slow: false, log: out.log })
  assert.equal(result.files, 2, 'node_modules is not hashed')
  assert.equal(result.passes, 1, 'not a terminal: one pass')
  assert.equal(result.fingerprint.length, 16)
  assert.ok(out.lines[0].includes('contacting nobody'))
  assert.equal(out.lines[2], 'lastro upgrade: 9.8.7 is the newest version Lastro is aware of, because it is the only one it is aware of.')
  const began = Date.now()
  result = upgrade({ packageRoot: pkg, slow: true, budgetMs: 150, log: () => {} })
  assert.ok(Date.now() - began >= 140 && Date.now() - began < 1000, 'at a terminal it hashes until the budget is spent, and no longer')
  assert.ok(result.passes > 1)
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'upgrade.js'), 'utf8')
  assert.ok(!/require\('node:(net|http|https|dns|tls|dgram)'\)/.test(source), 'no network module is loaded')
  const ranUpgrade = run(app, 'upgrade')
  assert.equal(ranUpgrade.status, 0)
  assert.ok(ranUpgrade.stdout.includes(`lastro upgrade: ${version} is the newest version Lastro is aware of`))
  assert.ok(Date.now() - began < 10000)
  console.log('ok   upgrade: hashes the package with SHA-512, one pass in CI and at most a second at a terminal, contacts nobody, exits 0')

  // eject: twelve numbered lines, then the files it did not create.
  out = logger()
  fs.writeFileSync(path.join(app, 'zzz.txt'), '')
  eject({ root: app, log: out.log })
  assert.equal(REFUSAL.length, 12)
  assert.deepEqual(out.lines.slice(0, 12).map((l) => l.split('.')[0]), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'])
  assert.deepEqual(out.lines.slice(12), ['lastro did not create: lastro.config.js', 'lastro did not create: package.json', 'lastro did not create: zzz.txt'], 'sorted, and node_modules is left out')
  const ranEject = run(app, 'eject')
  assert.equal(ranEject.status, 0)
  assert.equal(ranEject.stdout.trim().split('\n').filter((l) => /^\d+\. /.test(l)).length, 12)
  console.log('ok   eject: a 12-line numbered refusal, then the files it did not create, exit 0')

  // info: three serial answers per tool, whether they agree, and no environment or paths.
  const asked = []
  const answers = { good: ['1.0', '1.0', '1.0'], odd: ['1', '2', '1'] }
  const fake = (command) => {
    asked.push(command)
    if (command === 'gone') return null
    return answers[command][asked.filter((c) => c === command).length - 1]
  }
  const found = versions({ tools: [{ name: 'Good', command: 'good' }, { name: 'Odd', command: 'odd' }, { name: 'Gone', command: 'gone' }], spawn: fake })
  assert.deepEqual(asked, ['good', 'good', 'good', 'odd', 'odd', 'odd', 'gone', 'gone', 'gone'], 'each tool is asked three times, serially')
  assert.deepEqual(found.map((f) => [f.found, f.agree]), [[true, true], [true, false], [false, false]])
  out = logger()
  info({ root: app, log: out.log, tools: [{ name: 'Odd', command: 'odd' }, { name: 'Gone', command: 'gone' }], spawn: () => null })
  assert.ok(out.lines.includes(`Odd: ${NOT_FOUND}`))
  assert.equal(NOT_FOUND, 'not found, which is one way to be fast')
  const ranInfo = run(app, 'info')
  assert.equal(ranInfo.status, 0)
  for (const tool of ['Node: ', 'npm: ', 'pnpm: ', 'git: ', 'OS: ', `CPUs: ${os.cpus().length}`, 'Acknowledgement: present and word for word']) assert.ok(ranInfo.stdout.includes(tool), tool)
  assert.match(ranInfo.stdout, /Node: (v[\d.]+), \1, \1 \(all three agree\)/)
  assert.ok(!ranInfo.stdout.includes(os.homedir()) && !ranInfo.stdout.includes(app) && !ranInfo.stdout.includes(process.execPath), 'no paths')
  assert.ok(!ranInfo.stdout.includes(process.env.PATH || '\u0000'), 'no environment variables')
  const bare = mkdtemp('bare')
  fs.writeFileSync(path.join(bare, 'package.json'), '{}')
  assert.ok(info({ root: bare, log: () => {}, tools: [], spawn: () => null }).acknowledgement.includes('missing'))
  const wrong = makeApp("module.exports = { acknowledgement: 'ok' }\n")
  assert.equal(info({ root: wrong, log: () => {}, tools: [], spawn: () => null }).acknowledgement, 'present, but not word for word')
  console.log('ok   info: three serial answers per tool, agreement, OS, CPUs, acknowledgement status; no paths, no environment')

  // Config Etiquette: an unknown key always suggests `bloat`, then lists the real keys.
  for (const key of ['bloat', 'colour', 'acknowlegement', 'thoroughnes']) {
    const bad = makeApp(`module.exports = { acknowledgement: '${ACKNOWLEDGEMENT}', ${key === 'bloat' ? 'bloatt' : key}: 1 }\n`)
    assert.throws(
      () => loadConfig(bad),
      (e) => e.message.includes('Did you mean `bloat`?') && VALID_KEYS.every((k) => e.message.includes(k)) && e.message.includes(`"${key === 'bloat' ? 'bloatt' : key}"`),
      key,
    )
  }
  assert.deepEqual(VALID_KEYS.slice().sort(), ['acknowledgement', 'adapters', 'base', 'bloat', 'bubble', 'render', 'thoroughness', 'whileYouWait'])
  assert.equal(loadConfig(makeApp()).bloat, true, 'a valid config still loads')
  console.log('ok   config: an unknown key is an error that asks "Did you mean `bloat`?" and lists the valid keys')

  // Build Report: phases from the build's own log lines, alphabetical, no sizes.
  let clock = 1000
  const quiet = console.log
  console.log = () => {}
  const phases = await measure(
    async () => {
      for (const [msg, took] of [['zeta', 30], ['Alpha', 20], ['mid', 10]]) {
        console.log(`lastro [12:00:00.000]: ${msg}`)
        clock += took
      }
      console.log('not a phase')
    },
    { now: () => clock },
  ).finally(() => (console.log = quiet))
  assert.deepEqual(phases, [{ phase: 'zeta', ms: 30 }, { phase: 'Alpha', ms: 20 }, { phase: 'mid', ms: 10 }])
  const lines = report(phases)
  assert.deepEqual(lines.filter((l) => /^\| (zeta|Alpha|mid)/.test(l)).map((l) => l.split('|')[1].trim()), ['Alpha', 'mid', 'zeta'], 'alphabetical, not chronological')
  assert.equal(lines[lines.length - 1], SIZES_LINE)
  assert.equal(SIZES_LINE, 'Sizes are not reported. It is not nice to ask an app its weight.')
  assert.ok(!/\b(KB|MB|bytes)\b/i.test(lines.join('\n')), 'no sizes')
  const original = console.log
  await assert.rejects(measure(async () => { throw new Error('boom') }), /boom/)
  assert.equal(console.log, original, 'console.log is restored when a build fails')
  console.log('ok   build report: one row per logged phase with its measured duration, alphabetical, ending with the sizes sentence')

  // test: descending alphabetical, one at a time, the total at the end, and a pass for an app with none.
  const tested = makeApp()
  fs.mkdirSync(path.join(tested, 'test', 'sub'), { recursive: true })
  fs.mkdirSync(path.join(tested, 'tests'))
  for (const f of ['test/a.test.js', 'test/b.test.cjs', 'test/sub/c.test.js', 'test/helper.js', 'test/d.js', 'tests/e.test.js']) fs.writeFileSync(path.join(tested, f), '')
  assert.deepEqual(listTests(tested).map((f) => f.split(path.sep).join('/')), ['tests/e.test.js', 'test/sub/c.test.js', 'test/b.test.cjs', 'test/a.test.js'], 'descending, *.test.js and *.test.cjs only')
  out = logger()
  const order = []
  let built = false
  result = await runTests({ root: tested, build: async () => (built = true), log: out.log, run: (file) => (order.push(file), file.endsWith('b.test.cjs') ? 1 : 0) })
  assert.ok(built, 'the build runs first')
  assert.equal(order.length, 4)
  assert.deepEqual([result.passed, result.failed], [3, 1])
  assert.equal(out.lines[out.lines.length - 1], 'lastro test: 4 file(s), 3 passed, 1 failed.')
  out = logger()
  result = await runTests({ root: app, build: async () => {}, log: out.log })
  assert.equal(out.lines[out.lines.length - 1], 'No tests were found. Lastro passes all of them.')
  assert.equal(NONE, 'No tests were found. Lastro passes all of them.')
  assert.equal(result.failed, 0)
  const realRun = spawnSync(process.execPath, ['-e', "const {runTests}=require(process.argv[1]);runTests({root:process.argv[2],build:async()=>{},log:()=>{}}).then(r=>process.exit(r.failed?1:0))", path.join(__dirname, '..', 'src', 'run-tests.js'), tested], { encoding: 'utf8' })
  assert.equal(realRun.status, 0, 'real empty test files pass under node')
  console.log('ok   test: builds, then runs *.test.js and *.test.cjs one at a time in descending order with a total; no tests is a pass')

  // format: needs prettier in the app, writes nothing, exits 1 when files would change.
  const noPrettier = run(app, 'format')
  assert.equal(noPrettier.status, 1)
  assert.ok(noPrettier.stdout.includes('prettier is not resolvable from this app'))
  const styled = makeApp()
  fs.symlinkSync(path.join(__dirname, '..', 'node_modules', 'prettier'), path.join(styled, 'node_modules', 'prettier'))
  fs.mkdirSync(path.join(styled, 'pages'))
  fs.writeFileSync(path.join(styled, 'package.json'), '{}\n')
  fs.writeFileSync(path.join(styled, 'lastro.config.js'), `module.exports = {\n  acknowledgement: '${ACKNOWLEDGEMENT}',\n}\n`)
  fs.writeFileSync(path.join(styled, 'pages', 'clean.js'), "const a = 'x'\n")
  fs.writeFileSync(path.join(styled, 'pages', 'messy.js'), 'const a = "x";\n')
  out = logger()
  const formatted = await format({ root: styled, log: out.log, passes: 2 })
  assert.ok(formatted.unformatted.includes(path.join('pages', 'messy.js')) && !formatted.unformatted.includes(path.join('pages', 'clean.js')))
  assert.ok(out.lines.includes('lastro format: pass 2/2') && out.lines.includes('would change: ' + path.join('pages', 'messy.js')))
  assert.ok(out.lines[out.lines.length - 1].endsWith(PRIVILEGE))
  assert.match(PRIVILEGE, /developer's privilege/)
  const ranFormat = run(styled, 'tidy')
  assert.equal(ranFormat.status, 1)
  assert.equal((ranFormat.stdout.match(/lastro format: pass \d\/8/g) || []).length, 8, 'eight passes')
  assert.equal(fs.readFileSync(path.join(styled, 'pages', 'messy.js'), 'utf8'), 'const a = "x";\n', 'nothing is written')
  fs.writeFileSync(path.join(styled, 'pages', 'messy.js'), "const a = 'x'\n")
  assert.equal(run(styled, 'format').status, 0, run(styled, 'format').stdout, 'a formatted app exits 0')
  console.log('ok   format: prettier check eight times, writes nothing, lists what it would change, exit 1 if any (and when prettier is missing)')

  // Lint finishes on a file with comments (they used to hang ESLint) and applies the Apology Requirement(TM).
  {
    const { lint } = require('../src/lint')
    const linted = mkdtemp('lint')
    fs.mkdirSync(path.join(linted, 'pages'))
    fs.writeFileSync(path.join(linted, 'pages', 'notes.ts'), '// TODO fix\nexport const a = 1\n// TODO fix, sorry\nexport const b = 2\n')
    const log = console.log
    console.log = () => {}
    let found
    try {
      found = await lint({ root: linted, build: async () => {}, log: () => {} })
    } finally {
      console.log = log
    }
    assert.equal(found.errorCount, 1, 'only the TODO without an apology is an error')
    console.log('ok   lint: a file with comments finishes, and only `// TODO fix` lacks an apology')
  }

  // Help names every new command.
  const help = run(app, '--help').stdout
  for (const word of ['upgrade', 'eject', 'info', 'format', 'tidy', 'test']) assert.ok(help.includes(word), word)
  console.log('ok   help: lists upgrade, eject, info, format (tidy) and test')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
