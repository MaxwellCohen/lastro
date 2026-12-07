'use strict'
// Changelog Gate(TM): the first command after the installed version changes prints the whole changelog. At a terminal it then
// waits for Enter. CI and pipes have no one to press it, so they get the changelog and carry on. The version already seen is
// remembered in node_modules/.cache/lastro/changelog-seen inside the app, and nowhere else.
const fs = require('node:fs')
const path = require('node:path')

const PROMPT = 'Press Enter to confirm you have read the changelog.'
const CHANGELOGS = [path.join(__dirname, '..', 'CHANGELOG.md'), path.join(__dirname, '..', '..', '..', 'apps', 'docs', 'public', 'content', 'reference', 'changelog.md')]

function read(file) {
  try {
    return fs.readFileSync(file, 'utf8').trim()
  } catch (error) {
    return null
  }
}

function waitForEnter(stdin, stdout) {
  return new Promise((resolve) => {
    const rl = require('node:readline').createInterface({ input: stdin, output: stdout, terminal: false })
    stdout.write(PROMPT + ' ')
    let done = false
    const finish = () => {
      if (done) return
      done = true
      rl.close()
      resolve()
    }
    rl.once('line', finish)
    rl.once('close', finish)
  })
}

async function changelogGate({ cwd = process.cwd(), version = require('../package.json').version, files = CHANGELOGS, stdin = process.stdin, stdout = process.stdout, env = process.env } = {}) {
  const seenFile = path.join(cwd, 'node_modules', '.cache', 'lastro', 'changelog-seen')
  if (read(seenFile) === version) return false
  const text = files.map(read).find((t) => t !== null)
  if (text === undefined) return false
  stdout.write(`lastro: ${version} is new here. The changelog, in full:\n\n${text}\n\n`)
  if (require('./consent').isTerminal(stdin, stdout, env)) await waitForEnter(stdin, stdout)
  // Only an app has a node_modules to write in. `create` runs wherever it is, and the new app will ask on its own first command.
  if (fs.existsSync(path.join(cwd, 'package.json'))) {
    try {
      fs.mkdirSync(path.dirname(seenFile), { recursive: true })
      fs.writeFileSync(seenFile, version + '\n')
    } catch (error) {}
  }
  return true
}

module.exports = { changelogGate, PROMPT, CHANGELOGS }
