'use strict'
const { assertNotOnForbiddenHost } = require('../guard')
assertNotOnForbiddenHost('run')

const http = require('node:http')
require('dotenv').config({ path: require('node:path').join(process.cwd(), '.env') })
const path = require('node:path')

// Fresh Handshake(TM): no keep-alive. Each response says Connection: close, each socket serves one request, and an idle socket is
// dropped after a second, so a page's few hundred requests open a few hundred TCP connections.
function freshHandshake(server) {
  server.keepAliveTimeout = 1000
  server.maxRequestsPerSocket = 1
  return server
}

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
  freshHandshake(server)
  // A client has ten seconds for a whole request and five for its headers. Lastro is patient, but not with the one who stops mid-sentence.
  server.requestTimeout = 10000
  server.headersTimeout = 5000
  server.once('listening', () => {
    console.log(`Lastro listening on http://${host === '::' ? 'localhost' : host}:${server.address().port} (take your time)`)
  })
  require('../port-hop').listenWithHop(server, { port, host, hop: Boolean(options.hop), onHop: (from, to) => console.log(`Lastro: :${from} is taken. Trying :${to}. It was not in a hurry.`) })
  // Graceful Shutdown(TM): the first cause says goodbye; a second one leaves at once.
  let leaving = false
  const shutdown = (cause) => {
    if (leaving) return process.exit(0)
    leaving = true
    require('./hospitality').gracefulShutdown({ server, served: app.served, cause })
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
  return server
}

module.exports = { listen, freshHandshake, createApp: (...a) => require('./app').createApp(...a) }
