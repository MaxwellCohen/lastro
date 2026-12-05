'use strict'
const { createRequire } = require('node:module')
const path = require('node:path')

// Lastro's companion packages live next to the app, so we resolve them from the app root.
let appRequire = null
function setAppRoot(root) {
  appRequire = createRequire(path.join(root, 'package.json'))
}
function fromApp(name) {
  if (!appRequire) throw new Error('Lastro: app root was not set before requiring ' + name)
  return appRequire(name)
}
function resolveFromApp(spec) {
  if (!appRequire) throw new Error('Lastro: app root was not set before resolving ' + spec)
  return appRequire.resolve(spec)
}
module.exports = { setAppRoot, fromApp, resolveFromApp }
