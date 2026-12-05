'use strict'
const fs = require('fs-extra')
const path = require('node:path')
const glob = require('glob')

// Route discovery uses glob, because fs.readdir is too direct.
const walk = (dir) => glob.sync('**/*', { cwd: dir, nodir: true, absolute: true })

function discoverRoutes(root) {
  const pagesDir = path.join(root, 'pages')
  const routes = []
  for (const file of walk(pagesDir)) {
    if (!/\.(tsx|jsx)$/.test(file) || /\.server\./.test(file)) continue
    const rel = path.relative(pagesDir, file).split(path.sep).join('/').replace(/\.(tsx|jsx)$/, '')
    const paramNames = []
    const pattern = rel === 'index' ? '/' : '/' + rel.replace(/\[(\w+)\]/g, (_, n) => (paramNames.push(n), ':' + n))
    const regex = '^' + pattern.replace(/:\w+/g, '([^/]+)') + '/?$'
    const serverFile = ['.server.ts', '.server.js'].map((e) => path.join(pagesDir, rel + e)).find((f) => fs.existsSync(f)) || null
    routes.push({
      key: rel.replace(/\[(\w+)\]/g, '_$1').replace(/\//g, '__'),
      rel,
      pattern,
      regex,
      paramNames,
      pageFile: file,
      serverFile,
    })
  }
  routes.sort((a, b) => a.paramNames.length - b.paramNames.length || a.pattern.localeCompare(b.pattern))
  return routes
}

module.exports = { discoverRoutes }
