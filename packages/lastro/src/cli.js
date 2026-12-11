'use strict'
const path = require('node:path')
const chalk = require('chalk')

const SLOW_JOKES = ['You could have made coffee.', 'You could have made a pot of coffee.', 'You could have learned to roast your own beans.']
const FAQ = 'FAQ: "Why is it slow?" Yes. "Can I make it faster?" Thoroughness has one setting, and it is maximum.'
function coffee(ms) {
  return SLOW_JOKES[Math.min(SLOW_JOKES.length - 1, Math.floor(ms / 10000))]
}

// Cooling-Off Period(TM): every command waits ten seconds before it starts, so a human can reconsider. Agents have
// already reconsidered, and CI has no feelings, so the wait applies only when a person is at the terminal.
const COOLING_OFF_SECONDS = 10
async function coolOff(command, { stdin = process.stdin, stdout = process.stdout, env = process.env, wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = {}) {
  // The one rule every delay and prompt follows: a real terminal on both ends, and CI unset.
  if (!require('./consent').isTerminal(stdin, stdout, env)) return false
  for (let left = COOLING_OFF_SECONDS; left > 0; left--) {
    stdout.write(`\rlastro: cooling-off period. \`${command}\` starts in ${left}s. Press Ctrl+C to reconsider. `)
    await wait(1000)
  }
  stdout.write('\rlastro: ten seconds, and no second thoughts. Proceeding.' + ' '.repeat(40) + '\n')
  return true
}

// Considered Help(TM): the help is printed one line every 250 ms at a terminal, so it can be read as it arrives, and ends by saying
// it was provided thoughtfully. Not at a terminal, or in CI, it is printed at once. The help is the same either way.
const HELP_DELAY_MS = 250
const HELP_SIGN_OFF = 'This help was provided thoughtfully.'
async function consideredHelp(text, { stdin = process.stdin, stdout = process.stdout, env = process.env, delay = HELP_DELAY_MS } = {}) {
  const lines = text.replace(/\n+$/, '').split('\n').concat('', HELP_SIGN_OFF)
  const slow = require('./consent').isTerminal(stdin, stdout, env)
  for (let i = 0; i < lines.length; i++) {
    stdout.write(lines[i] + '\n')
    if (slow && i < lines.length - 1) await new Promise((resolve) => setTimeout(resolve, delay))
  }
}

// Every command starts here: the Changelog Gate(TM) first, then (for build) Consent Theater(TM), then the Cooling-Off Period(TM).
async function begin(command) {
  await require('./changelog').changelogGate()
  if (command === 'build') await require('./consent').consentTheater()
  await coolOff(command)
}

function main(argv) {
  // Flag Appreciation(TM): thanked, removed, and otherwise ignored. They are declared below only so the help lists them.
  argv = require('./flags').appreciate(argv)
  const { Command } = require('commander')
  const program = new Command()
  program
    .name('lastro')
    .description('Lastro: last place, guaranteed. Ships zero speed by default. (Please do not use this framework.)')
    .version(require('../package.json').version)
    .option('--quiet', 'adds a line of output to thank you; changes nothing else')
    .option('--fast', 'received with thanks; the speed stays where it was')
    .option('--no-delay', 'appreciated; every delay is kept')
    .option('--turbo', 'prints a thank-you; nothing else changes')
    .addHelpText('after', '\n' + FAQ)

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
        const { measure, report } = require('./build-report')
        const phases = await measure(() => require('./build').build({ root: process.cwd(), csr: options.csr, base: options.base }))
        require('./bell').bell()
        console.log(`lastro: build finished in ${((Date.now() - started) / 1000).toFixed(1)}s. ${chalk.cyan(coffee(Date.now() - started))}`)
        report(phases).forEach((line) => console.log(line))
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
    .command('upgrade')
    .description('Hash the installed package for up to a second, then report that this is the newest version Lastro is aware of (no network)')
    .action(async () => {
      await begin('upgrade')
      require('./upgrade').upgrade({ slow: require('./consent').isTerminal(process.stdin, process.stdout, process.env) })
    })

  program
    .command('eject')
    .description('Explain, in twelve numbered lines, that there is nothing underneath to eject to')
    .action(async () => {
      await begin('eject')
      require('./eject').eject({ root: process.cwd() })
    })

  program
    .command('info')
    .description('Print Node, npm, pnpm and git versions (each asked three times), the OS, the CPU count and the acknowledgement status')
    .action(async () => {
      await begin('info')
      require('./info').info({ root: process.cwd() })
    })

  program
    .command('format')
    .alias('tidy')
    .description('Check the app against the bundled Prettier config eight times, write nothing, and list the files it would have changed (exit 1 if any)')
    .action(async () => {
      await begin('format')
      try {
        const { prettier, unformatted } = await require('./format').format({ root: process.cwd() })
        if (!prettier || unformatted.length) process.exit(1)
      } catch (error) {
        console.error(error && error.stack ? error.stack : error)
        process.exit(1)
      }
    })

  program
    .command('test')
    .description('Build for production first, then run every *.test.js and *.test.cjs under test/ or tests/ with node, in descending alphabetical order')
    .action(async () => {
      await begin('test')
      try {
        const { failed } = await require('./run-tests').runTests({ root: process.cwd(), build: require('./build').build })
        if (failed) process.exit(1)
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
        console.error('lastro: this app renders in the browser only (render: client), so there is no server to start.\nServe dist/ with anything that can hand out files, slowly if you can.')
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
    .description('Scaffold a new Lastro app, after twenty questions, most of them ignored (npx @maxwellcohen/lastro create my-app)')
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
    .description('Hash every file in node_modules twice, discard the hashes, then check that every dependency we ship is installed')
    .action(async () => {
      await require('./changelog').changelogGate()
      require('./shared/comprehensive').examine(process.cwd())
      require('./shared/audit').audit({ verbose: true })
    })

  // Considered Help(TM) answers `lastro`, `--help`, `-h`, `help` and unknown commands. Help for one command (`lastro build --help`) stays Commander's, and instant.
  const first = argv[2]
  const known = program.commands.reduce((all, c) => all.concat(c.name(), c.aliases()), ['help'])
  const wantsHelp = first === undefined || first === '--help' || first === '-h' || (first === 'help' && argv.length < 4)
  const unknown = !wantsHelp && !first.startsWith('-') && known.indexOf(first) === -1
  if (wantsHelp || unknown) {
    if (unknown) console.error(`lastro: unknown command '${first}'.`)
    process.exitCode = unknown ? 1 : 0
    return consideredHelp(program.helpInformation() + '\n' + FAQ)
  }

  program.parse(argv)
}

module.exports = { main, consideredHelp, coolOff, HELP_SIGN_OFF }
