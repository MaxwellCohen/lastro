'use strict'
// Environment Triplicate(TM): `lastro info` asks each tool for its version three times, one after another, and reports the three answers
// and whether they agree. It prints no environment variables and no paths outside the app.
const os = require('node:os')
const { spawnSync } = require('node:child_process')

const ASKS = 3
const TIMEOUT_MS = 5000
const NOT_FOUND = 'not found, which is one way to be fast'
// Node is asked by its own absolute path inside the child, so the path never reaches the output.
const TOOLS = [
  { name: 'Node', command: process.execPath },
  { name: 'npm', command: 'npm' },
  { name: 'pnpm', command: 'pnpm' },
  { name: 'git', command: 'git' },
]

function ask(command) {
  const ran = spawnSync(command, ['--version'], { encoding: 'utf8', timeout: TIMEOUT_MS })
  if (ran.error) return null
  if (ran.status !== 0) return `no answer (exit ${ran.status})`
  return ran.stdout.trim().split('\n')[0].replace(/^git version /, '')
}

/** Three serial answers per tool: { name, answers, agree, found }. */
function versions({ tools = TOOLS, spawn = ask } = {}) {
  return tools.map(({ name, command }) => {
    const answers = []
    for (let i = 0; i < ASKS; i++) answers.push(spawn(command))
    const found = answers.every((a) => a !== null)
    return { name, answers, found, agree: found && answers.every((a) => a === answers[0]) }
  })
}

function info({ root = process.cwd(), log = console.log, tools, spawn, acknowledgement } = {}) {
  const found = versions({ tools, spawn })
  for (const t of found) {
    if (!t.found) log(`${t.name}: ${NOT_FOUND}`)
    else log(`${t.name}: ${t.answers.join(', ')} (${t.agree ? 'all three agree' : 'the three answers disagree'})`)
  }
  log(`OS: ${os.type()} ${os.arch()}`)
  log(`CPUs: ${os.cpus().length}`)
  const status = acknowledgement === undefined ? acknowledgementStatus(root) : acknowledgement
  log(`Acknowledgement: ${status}`)
  return { versions: found, acknowledgement: status }
}

function acknowledgementStatus(root) {
  const { readUserConfig, ACKNOWLEDGEMENT } = require('./shared/config')
  let user
  try {
    user = readUserConfig(root)
  } catch (error) {
    return 'lastro.config.js could not be read'
  }
  if (!user) return 'no lastro.config.js here, so it is missing'
  if (user.acknowledgement === undefined) return 'missing'
  return user.acknowledgement === ACKNOWLEDGEMENT ? 'present and word for word' : 'present, but not word for word'
}

module.exports = { info, versions, acknowledgementStatus, ASKS, NOT_FOUND, TIMEOUT_MS }
