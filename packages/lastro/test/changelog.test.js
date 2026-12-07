'use strict'
// Changelog Gate(TM): printed once per installed version, never blocks without a terminal, remembered inside the app.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { PassThrough } = require('node:stream')
const { changelogGate, PROMPT } = require('../src/changelog')

function streams(tty) {
  const stdin = new PassThrough()
  const stdout = new PassThrough()
  stdin.isTTY = tty
  stdout.isTTY = tty
  let out = ''
  stdout.on('data', (chunk) => (out += chunk))
  return { stdin, stdout, text: () => out }
}

async function main() {
  const app = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-gate-'))
  fs.writeFileSync(path.join(app, 'package.json'), '{}')
  const log = path.join(app, 'log.md')
  fs.writeFileSync(log, '## [9.9.9]\n\n- Something was added.\n')
  const seen = path.join(app, 'node_modules', '.cache', 'lastro', 'changelog-seen')
  const run = (s, version, extra) => changelogGate({ cwd: app, version, files: [log], stdin: s.stdin, stdout: s.stdout, env: {}, ...extra })

  // Not a terminal: print it, do not wait, remember it.
  let s = streams(false)
  assert.equal(await run(s, '9.9.9'), true)
  assert.ok(s.text().includes('Something was added.'), 'the whole changelog is printed')
  assert.ok(!s.text().includes(PROMPT), 'no prompt without a terminal')
  assert.equal(fs.readFileSync(seen, 'utf8').trim(), '9.9.9')
  console.log('ok   changelog: without a TTY the changelog is printed, nothing waits, and the version is recorded')

  // Same version: silent.
  s = streams(false)
  assert.equal(await run(s, '9.9.9'), false)
  assert.equal(s.text(), '')
  // New version: printed again.
  s = streams(false)
  assert.equal(await run(s, '9.9.10'), true)
  assert.equal(fs.readFileSync(seen, 'utf8').trim(), '9.9.10')
  console.log('ok   changelog: shown once per version')

  // Terminal: waits for Enter, and records only after it.
  fs.rmSync(path.join(app, 'node_modules'), { recursive: true })
  s = streams(true)
  let finished = false
  const pending = run(s, '9.9.9').then(() => (finished = true))
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.ok(s.text().includes(PROMPT), 'the prompt is shown')
  assert.equal(finished, false, 'it waits')
  assert.equal(fs.existsSync(seen), false, 'not recorded before Enter')
  s.stdin.write('\n')
  await pending
  assert.equal(fs.readFileSync(seen, 'utf8').trim(), '9.9.9')
  console.log('ok   changelog: at a terminal it waits for Enter')

  // CI never waits, even with a terminal attached. A folder that is not an app is not written to.
  const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-gate-bare-'))
  s = streams(true)
  await changelogGate({ cwd: bare, version: '9.9.9', files: [log], stdin: s.stdin, stdout: s.stdout, env: { CI: '1' } })
  assert.ok(!s.text().includes(PROMPT))
  assert.equal(fs.existsSync(path.join(bare, 'node_modules')), false, 'no package.json, no cache directory')
  console.log('ok   changelog: CI does not wait, and a folder without package.json is not written to')

  // The shipped copy matches the docs.
  const docs = path.join(__dirname, '..', '..', '..', 'apps', 'docs', 'public', 'content', 'reference', 'changelog.md')
  const shipped = path.join(__dirname, '..', 'CHANGELOG.md')
  if (fs.existsSync(docs)) assert.equal(fs.readFileSync(shipped, 'utf8'), fs.readFileSync(docs, 'utf8'), 'CHANGELOG.md is assembled from the docs changelog')
  console.log('ok   changelog: the package ships the docs changelog')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
