'use strict'
const { assertNotOnForbiddenHost } = require('../guard')
assertNotOnForbiddenHost('run')

const http = require('node:http')
require('dotenv').config({ path: require('node:path').join(process.cwd(), '.env') })
const path = require('node:path')

function listen(options = {}) {
  const { createApp } = require('./app')
  const distDir = options.distDir || path.join(process.cwd(), 'dist')
  const app = createApp({ distDir })
  const port = Number.parseInt(process.env.PORT || String(options.port || 3000), 10)
  const host = process.env.HOST || '::'
  const server = http.createServer((req, res) => {
    app.handle(req, res).catch((error) => {
      console.error(error)
      if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/html; charset=utf-8' })
      res.end(require('../shared/error-quiz').errorQuizPage(error))
    })
  })
  server.listen(port, host, () => {
    console.log(`Lastro listening on http://${host === '::' ? 'localhost' : host}:${port} (take your time)`)
  })
  const shutdown = () => {
    server.closeAllConnections()
    server.close(() => process.exit(0))
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
  return server
}

module.exports = { listen, createApp: (...a) => require('./app').createApp(...a) }
