'use strict'
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const crypto = require('node:crypto')
const { assertNotOnForbiddenHost } = require('./guard')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
}

/** A tiny static file server that behaves like GitHub Pages: base path prefix, directory indexes, trailing-slash redirects, 404.html. */
function createPreview({ dir, base = '/' }) {
  // Static files are cached like GitHub Pages would: HTML revalidates, versioned assets (?v=) are kept for a year.
  const send = (res, status, file, req) => {
    const body = fs.readFileSync(file)
    const etag = '"' + crypto.createHash('sha1').update(body).digest('hex') + '"'
    const html = path.extname(file) === '.html'
    const versioned = !html && status === 200 && /[?&]v=/.test(req.url)
    const headers = { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': html || status !== 200 ? 'no-cache' : versioned ? 'public, max-age=31536000, immutable' : 'public, no-cache', etag }
    if (status === 200 && req.headers['if-none-match'] === etag) return res.writeHead(304, headers).end()
    res.writeHead(status, { ...headers, 'content-length': body.length })
    res.end(body)
  }
  return http.createServer((req, res) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    } catch (error) {
      res.writeHead(400).end('400 Bad Request')
      return
    }
    const notFound = () => {
      const page = path.join(dir, '404.html')
      if (fs.existsSync(page)) send(res, 404, page, req)
      else res.writeHead(404, { 'content-type': 'text/plain' }).end('404: Not found. We looked slowly.')
    }
    if (pathname + '/' === base) {
      res.writeHead(301, { location: base }).end()
      return
    }
    if (pathname.indexOf(base) !== 0) return notFound()
    const file = path.join(dir, pathname.slice(base.length))
    if (file !== dir && file.indexOf(dir + path.sep) !== 0) return notFound()
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { location: pathname + '/' }).end()
        return
      }
      const index = path.join(file, 'index.html')
      return fs.existsSync(index) ? send(res, 200, index, req) : notFound()
    }
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return send(res, 200, file, req)
    notFound()
  })
}

function preview({ dir, base, port = 4173, hop = false }) {
  assertNotOnForbiddenHost('run')
  const server = createPreview({ dir, base })
  server.once('listening', () => console.log(`lastro: previewing ${dir} at http://127.0.0.1:${server.address().port}${base} (Ctrl+C to stop; it will not hurry)`))
  require('./port-hop').listenWithHop(server, { port, host: '127.0.0.1', hop, onHop: (from, to) => console.log(`lastro: :${from} is taken. Trying :${to}. It was not in a hurry.`) })
  return server
}

module.exports = { createPreview, preview }
