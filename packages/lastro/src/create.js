'use strict'
// `npx @maxwellcohen/lastro create my-app`: scaffolds the starter, with prompts.
const path = require('node:path')
const fs = require('fs-extra')
const chalk = require('chalk')
const execa = require('execa')
const { assertNotOnForbiddenHost } = require('./guard')

const REFUSED = ['Vercel', 'Cloudflare', 'Netlify']

async function ask(name, yes) {
  if (yes) return { name, thoroughness: 'maximum', bloat: true, host: 'A VPS named bob' }
  const inquirer = require('inquirer')
  const answers = await inquirer.prompt([
    { type: 'input', name: 'name', message: 'What shall we call this slow thing?', default: name || 'my-slow-app' },
    { type: 'list', name: 'thoroughness', message: 'How much thoroughness would you like?', choices: ['maximum', 'maximum (again)', 'maximum (but sincerely)'] },
    { type: 'confirm', name: 'bloat', message: 'Include bloat? (there is no wrong answer, but there is only one right one)', default: true },
    { type: 'list', name: 'host', message: 'Where will you deploy it?', choices: ['A Raspberry Pi', 'A NAS under a desk', 'A VPS named bob', 'Vercel', 'Cloudflare', 'Netlify'] },
  ])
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
  if (!template) throw new Error('The starter template is missing. Lastro is not even slow, it is absent.')
  await fs.copy(template, target)
  const pkgPath = path.join(target, 'package.json')
  const pkg = await fs.readJson(pkgPath)
  pkg.name = answers.name
  await fs.writeJson(pkgPath, pkg, { spaces: 2 })
  execa.sync('git', ['init', '-q'], { cwd: target, reject: false })
  console.log(chalk.green(`Created ${answers.name}. Next steps (take your time):`))
  console.log(`  cd ${answers.name}\n  pnpm install   # go make coffee\n  pnpm build     # go make a second coffee\n  pnpm start`)
  return target
}

module.exports = { create }
