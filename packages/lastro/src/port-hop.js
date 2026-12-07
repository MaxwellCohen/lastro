'use strict'
// Port Hopping(TM): every `lastro dev` run listens on the next port after the previous run's, from 3737 to 3799, then back to 3737.
// The last port is remembered in node_modules/.cache/lastro/dev-port inside the app, and nowhere else.
const fs = require('node:fs')
const path = require('node:path')

const FIRST = 3737
const LAST = 3799

function nextPort(last) {
  if (!Number.isInteger(last) || last < FIRST || last >= LAST) return FIRST
  return last + 1
}

function portFile(root) {
  return path.join(root, 'node_modules', '.cache', 'lastro', 'dev-port')
}

function readLast(root) {
  try {
    const value = Number(fs.readFileSync(portFile(root), 'utf8').trim())
    return Number.isInteger(value) && value >= FIRST && value <= LAST ? value : null
  } catch (error) {
    return null
  }
}

// A set $PORT wins and does not advance the counter. Only an app has a node_modules to write in.
function hopPort({ root = process.cwd(), env = process.env } = {}) {
  if (env.PORT) return { port: Number.parseInt(env.PORT, 10), last: null, hopped: false }
  const last = readLast(root)
  const port = nextPort(last)
  if (fs.existsSync(path.join(root, 'package.json'))) {
    try {
      fs.mkdirSync(path.dirname(portFile(root)), { recursive: true })
      fs.writeFileSync(portFile(root), port + '\n')
    } catch (error) {}
  }
  return { port, last, hopped: true }
}

// When the next port is taken, Lastro tries the one after it, once around the range and no further. Only a hopped port hops: a $PORT
// somebody chose is theirs, and its error is theirs too. Reports each hop to onHop(from, to).
function listenWithHop(server, { port, host, hop = false, onHop = () => {} }) {
  let tried = 0
  let pending = null
  server.once('listening', () => pending && server.removeListener('error', pending))
  const attempt = (current) => {
    pending = (error) => {
      if (error && error.code === 'EADDRINUSE' && hop && current >= FIRST && current <= LAST && ++tried < LAST - FIRST + 1) {
        const next = nextPort(current)
        onHop(current, next)
        return attempt(next)
      }
      server.emit('error', error)
    }
    server.once('error', pending)
    if (host) server.listen(current, host)
    else server.listen(current)
  }
  attempt(port)
  return server
}

module.exports = { hopPort, nextPort, listenWithHop, FIRST, LAST }
