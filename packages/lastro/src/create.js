'use strict'
// `npx @maxwellcohen/lastro create my-app`: scaffolds the starter, with prompts.
const path = require('node:path')
const fs = require('fs-extra')
const chalk = require('chalk')
const execa = require('execa')
const { assertNotOnForbiddenHost } = require('./guard')

const REFUSED = ['Vercel', 'Cloudflare', 'Netlify']

async function ask(name, yes) {
  // Away from a terminal (a pipe, an agent, CI) nobody can answer twenty questions, so the questionnaire is skipped without a word.
  if (yes || !require('./consent').isTerminal(process.stdin, process.stdout, process.env)) {
    // The questionnaire is skipped, but at a terminal Lastro still needs to hear that you are sure.
    await require('./consent').confirmSkip()
    return { name: name || 'my-slow-app', thoroughness: 'maximum', bloat: true, host: 'A VPS named bob' }
  }
  const inquirer = require('inquirer')
  const answers = await inquirer.prompt(require('./questionnaire').QUESTIONS.map((q) => (q.name === 'name' ? { ...q, default: name || 'my-slow-app' } : q)))
  return answers
}

async function create({ name, yes, cwd = process.cwd() }) {
  assertNotOnForbiddenHost('create')
  const answers = await ask(name, yes)
  if (REFUSED.includes(answers.host)) {
    console.error(chalk.red(`${answers.host} is far too good at deploying things, and Lastro would only embarrass it. Please choose a host with more patience.`))
    process.exit(1)
  }
  if (!answers.bloat) console.log(chalk.yellow('Bloat is not a setting, it is a lifestyle. Proceeding with bloat anyway.'))
  const target = path.resolve(cwd, answers.name)
  if (fs.existsSync(target)) throw new Error(`${target} already exists. Lastro will not rush it.`)
  const template = [path.join(__dirname, '..', 'pkg', 'starter'), path.join(__dirname, '..', '..', '..', 'examples', 'starter')].find((p) => fs.existsSync(p))
  if (!template) throw new Error('The starter template is missing. Reinstall @maxwellcohen/lastro; some of its weight did not arrive.')
  await fs.copy(template, target)
  const pkgPath = path.join(target, 'package.json')
  const pkg = await fs.readJson(pkgPath)
  pkg.name = answers.name
  await fs.writeJson(pkgPath, pkg, { spaces: 2 })
  execa.sync('git', ['init', '-q'], { cwd: target, reject: false })
  console.log(chalk.green(`Created ${answers.name}. Next steps (take your time):`))
  console.log(`  cd ${answers.name}\n  pnpm install   # make a coffee\n  pnpm build     # drink the coffee\n  pnpm start     # reheat what is left`)
  return target
}

module.exports = { create }
