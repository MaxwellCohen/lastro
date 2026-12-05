'use strict'
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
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
  const send = (res, status, file, extra = {}) => {
    const body = fs.readFileSync(file)
    res.writeHead(status, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-store', ...extra })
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
      if (fs.existsSync(page)) send(res, 404, page)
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
      return fs.existsSync(index) ? send(res, 200, index) : notFound()
    }
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return send(res, 200, file)
    notFound()
  })
}

function preview({ dir, base, port = 4173 }) {
  assertNotOnForbiddenHost('run')
  const server = createPreview({ dir, base })
  server.listen(port, '127.0.0.1', () => console.log(`lastro: previewing ${dir} at http://127.0.0.1:${port}${base} (Ctrl+C to stop; it will not hurry)`))
  return server
}

module.exports = { createPreview, preview }
