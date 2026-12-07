'use strict'
const path = require('node:path')
const chalk = require('chalk')

const SLOW_JOKES = ['You could have made coffee.', 'You could have made a pot of coffee.', 'You could have learned to roast your own beans.']
function coffee(ms) {
  return SLOW_JOKES[Math.min(SLOW_JOKES.length - 1, Math.floor(ms / 10000))]
}

// Cooling-Off Period(TM): every command waits ten seconds before it starts, so a human can reconsider. Agents have
// already reconsidered, and CI has no feelings, so the wait applies only when a person is at the terminal.
const COOLING_OFF_SECONDS = 10
async function coolOff(command) {
  if (!process.stdout.isTTY || !process.stdin.isTTY) return
  for (let left = COOLING_OFF_SECONDS; left > 0; left--) {
    process.stdout.write(`\rlastro: cooling-off period. \`${command}\` starts in ${left}s. Press Ctrl+C to reconsider. `)
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  process.stdout.write('\rlastro: you did not reconsider. Proceeding.' + ' '.repeat(40) + '\n')
}

// Every command starts here: the Changelog Gate(TM) first, then (for build) Consent Theater(TM), then the Cooling-Off Period(TM).
async function begin(command) {
  await require('./changelog').changelogGate()
  if (command === 'build') await require('./consent').consentTheater()
  await coolOff(command)
}

function main(argv) {
  const { Command } = require('commander')
  const program = new Command()
  program
    .name('lastro')
    .description('Lastro: last place, guaranteed. Ships zero speed by default. (Please do not use this framework.)')
    .version(require('../package.json').version)
    .addHelpText('after', '\nFAQ: "Why is it slow?" Yes. "Can I make it faster?" Thoroughness has one setting, and it is maximum.')

  program
    .command('build')
    .alias('dawdle')
    .description('Build for production, thoroughly. No caches were harmed (none were invited).')
    .option('--csr', 'static client-side export: plain files, empty HTML shells, no server. Server rendering was too fast for documentation.')
    .option('--base <path>', 'base path for every asset, module and link, e.g. /lastro/ for GitHub Pages (also LASTRO_BASE)')
    .action(async (options) => {
      await begin('build')
      const started = Date.now()
      try {
        await require('./build').build({ root: process.cwd(), csr: options.csr, base: options.base })
        console.log(`lastro: build finished in ${((Date.now() - started) / 1000).toFixed(1)}s. ${chalk.cyan(coffee(Date.now() - started))}`)
      } catch (error) {
        console.error(error && error.stack ? error.stack : error)
        process.exit(1)
      }
    })

  program
    .command('lint')
    .alias('nitpick')
    .description('Build for production first, so the lint is about code that exists, then lint pages/ and components/ eight times and report the last run')
    .action(async () => {
      await begin('lint')
      const started = Date.now()
      try {
        const log = (message) => console.log(`lastro: ${message}`)
        const { errorCount } = await require('./lint').lint({ root: process.cwd(), build: require('./build').build, log })
        console.log(`lastro: lint finished in ${((Date.now() - started) / 1000).toFixed(1)}s. ${chalk.cyan(coffee(Date.now() - started))}`)
        if (errorCount) process.exit(1)
      } catch (error) {
        console.error(error && error.stack ? error.stack : error)
        process.exit(1)
      }
    })

  program
    .command('dev')
    .alias('ponder')
    .description('Starting the slowest dev server in the West: a full production build, then serve it. Hot reload is a form of speed, and we have standards.')
    .action(async () => {
      await begin('dev')
      console.log('lastro: Starting the slowest dev server in the West...')
      try {
        await require('./dev').dev({ root: process.cwd() })
      } catch (error) {
        console.error(error && error.stack ? error.stack : error)
        process.exit(1)
      }
    })

  program
    .command('start')
    .alias('amble')
    .description('Serve the production build, at a leisurely pace (the users will wait, they always do)')
    .action(async () => {
      await begin('start')
      require('./guard').assertNotOnForbiddenHost('run')
      if (require('./shared/config').loadConfig(process.cwd()).render === 'client') {
        console.error('lastro: this app renders in the browser only (render: client). There is no server to start. That was the point. Serve dist/ with anything that can hand out files, slowly if you can.')
        process.exit(1)
      }
      console.log('lastro: Warming up the cold start (it stays cold, we are just being polite)...')
      require('./server').listen({ distDir: path.join(process.cwd(), 'dist') })
    })

  program
    .command('preview')
    .description('Serve a static (--csr) export the way GitHub Pages would: under its base path, at a leisurely pace')
    .option('--base <path>', 'base path the export was built with (default: from lastro.config.js, then LASTRO_BASE)')
    .option('--port <port>', 'port to listen on', '4173')
    .action(async (options) => {
      await begin('preview')
      const { normalizeBase, loadConfig } = require('./shared/config')
      const config = loadConfig(process.cwd())
      require('./preview').preview({
        dir: path.join(process.cwd(), 'dist'),
        base: normalizeBase(options.base || process.env.LASTRO_BASE || config.base),
        port: Number(options.port),
      })
    })

  program
    .command('create [name]')
    .description('Scaffold a new Lastro app, with prompts that ask you things (npx @maxwellcohen/lastro create my-app)')
    .option('-y, --yes', 'accept every default, including the bloat')
    .action(async (name, options) => {
      await require('./changelog').changelogGate()
      try {
        await require('./create').create({ name, yes: options.yes })
      } catch (error) {
        console.error(error && error.message ? error.message : error)
        process.exit(1)
      }
    })

  program
    .command('doctor')
    .alias('therapy')
    .description('Hash every file in node_modules twice, audit that every dependency we ship is installed, and ask how they are feeling')
    .action(async () => {
      await require('./changelog').changelogGate()
      require('./shared/comprehensive').examine(process.cwd())
      require('./shared/audit').audit({ verbose: true })
    })

  program.parse(argv)
}

module.exports = { main }
