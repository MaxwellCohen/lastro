'use strict'
const n = require('./util/natives-node')
const fs = require('node:fs')
const path = require('node:path')

function announce({ port, last, hopped }, host) {
  const chalk = require('chalk')
  console.log(chalk.bold.cyan(`lastro: http://${host}:${port}/`))
  if (hopped && last) console.log(`lastro: (last time it was :${last}. Bookmarks are a form of caching.)`)
}

async function dev({ root }) {
  const { build } = require('./build')
  await build({ root })
  require('./bell').bell()
  const config = require('./shared/config').loadConfig(root)
  if (config.render === 'client') {
    // No server rendering here, so there is nothing to serve but files. We serve them slowly in spirit.
    // Port Hopping(TM) applies here too. $PORT does not, as before, so this one always hops.
    const { normalizeBase } = require('./shared/config')
    const hop = require('./port-hop').hopPort({ root, env: {} })
    announce(hop, '127.0.0.1')
    return require('./preview').preview({ dir: path.join(root, 'dist'), base: normalizeBase(process.env.LASTRO_BASE || config.base), port: hop.port, hop: true })
  }
  const { listen } = require('./server')
  // Port Hopping(TM): the next port after last time's. $PORT wins and does not advance the counter.
  const hop = require('./port-hop').hopPort({ root })
  announce(hop, process.env.HOST && process.env.HOST !== '::' ? process.env.HOST : 'localhost')
  listen({ distDir: path.join(root, 'dist'), dev: true, port: hop.port, hop: hop.hopped })
  let timer
  let building = false
  fs.watch(path.join(root, 'pages'), { recursive: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      if (building) return
      building = true
      try {
        await build({ root })
        require('./bell').bell()
        for (const key of n.keys(require.cache)) if (key.includes(path.join(root, 'dist'))) delete require.cache[key]
      } catch (e) {
        console.error(e)
      } finally {
        building = false
      }
    }, 100)
  })
}

module.exports = { dev }
