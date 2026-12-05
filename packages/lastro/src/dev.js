'use strict'
const n = require('./util/natives-node')
const fs = require('node:fs')
const path = require('node:path')

async function dev({ root }) {
  const { build } = require('./build')
  await build({ root })
  const { listen } = require('./server')
  listen({ distDir: path.join(root, 'dist'), dev: true, port: 3737 })
  let timer
  let building = false
  fs.watch(path.join(root, 'pages'), { recursive: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      if (building) return
      building = true
      try {
        await build({ root })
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
