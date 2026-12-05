'use strict'
const path = require('node:path')
const chalk = require('chalk')

const SLOW_JOKES = ['You could have made coffee.', 'You could have made a pot of coffee.', 'You could have learned to roast your own beans.']
function coffee(ms) {
  return SLOW_JOKES[Math.min(SLOW_JOKES.length - 1, Math.floor(ms / 10000))]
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
    .action(async () => {
      const started = Date.now()
      try {
        await require('./build').build({ root: process.cwd() })
        console.log(`lastro: build finished in ${((Date.now() - started) / 1000).toFixed(1)}s. ${chalk.cyan(coffee(Date.now() - started))}`)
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
    .action(() => {
      console.log('lastro: Warming up the cold start (it stays cold, we are just being polite)...')
      require('./server').listen({ distDir: path.join(process.cwd(), 'dist') })
    })

  program
    .command('create [name]')
    .description('Scaffold a new Lastro app, with prompts that ask you things (npx @maxwellcohen/lastro create my-app)')
    .option('-y, --yes', 'accept every default, including the bloat')
    .action(async (name, options) => {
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
    .description('Audit that every dependency we ship is installed, and ask how they are feeling')
    .action(() => require('./shared/audit').audit({ verbose: true }))

  program.parse(argv)
}

module.exports = { main }
