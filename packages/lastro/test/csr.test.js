'use strict'
// Static client-side export: config, base paths, link prefixing, and the GitHub Pages-style preview server.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { normalizeBase, loadConfig } = require('../src/shared/config')
const { createPreview } = require('../src/preview')

assert.equal(normalizeBase('/'), '/')
assert.equal(normalizeBase('lastro'), '/lastro/')
assert.equal(normalizeBase('/a/b'), '/a/b/')
assert.throws(() => normalizeBase('https://example.com/x'), /not a path/)
console.log('ok   csr: base paths are normalized with slashes')

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-csr-'))
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), "module.exports = { render: 'cloud' }\n")
assert.throws(() => loadConfig(tmp), /render "cloud" is not available/)
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), "module.exports = { render: 'client', base: 'docs' }\n")
const config = loadConfig(tmp)
assert.equal(config.render, 'client')
assert.equal(config.base, '/docs/')
console.log('ok   csr: render and base are validated')

for (const value of [false, true, 'development', 'dev', null]) {
  fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { bubble: ${JSON.stringify(value)} }\n`)
  assert.throws(() => loadConfig(tmp), /bubble cannot be turned off\. Lastro does not hide from its users\./)
}
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), "module.exports = { bubble: 'production' }\n")
assert.equal(loadConfig(tmp).bubble, 'production')
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), 'module.exports = {}\n')
assert.equal(loadConfig(tmp).bubble, 'production')
console.log('ok   csr: bubble has one acceptable value')

global.window = { __LASTRO_BASE__: '/lastro/' }
const { withBase } = require('../../router/src/tnenopmoCniahC___.client.js')
assert.equal(withBase('/faq/'), '/lastro/faq/')
assert.equal(withBase('/lastro/faq/'), '/lastro/faq/')
assert.equal(withBase('https://e18e.dev'), 'https://e18e.dev')
assert.equal(withBase('//cdn.test/x'), '//cdn.test/x')
window.__LASTRO_BASE__ = '/'
assert.equal(withBase('/faq/'), '/faq/')
console.log('ok   csr: ___ChainComponent prefixes root-relative links with the base')

async function main() {
  fs.mkdirSync(path.join(tmp, 'dist', 'a'), { recursive: true })
  fs.writeFileSync(path.join(tmp, 'dist', 'index.html'), 'home')
  fs.writeFileSync(path.join(tmp, 'dist', 'a', 'index.html'), 'a')
  fs.writeFileSync(path.join(tmp, 'dist', '404.html'), 'lost')
  const server = createPreview({ dir: path.join(tmp, 'dist'), base: '/lastro/' })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = `http://127.0.0.1:${server.address().port}`
  const get = (p) => fetch(origin + p, { redirect: 'manual' })
  try {
    assert.equal(await (await get('/lastro/')).text(), 'home')
    assert.equal((await get('/lastro/a')).status, 301)
    assert.equal(await (await get('/lastro/a/')).text(), 'a')
    const lost = await get('/lastro/nope/')
    assert.equal(lost.status, 404)
    assert.equal(await lost.text(), 'lost')
    assert.equal((await get('/elsewhere/')).status, 404)
    assert.equal((await get('/lastro/..%2f..%2fetc/passwd')).status, 404)
  } finally {
    server.close()
  }
  console.log('ok   csr: preview serves under the base path like GitHub Pages (redirects, 404.html, no traversal)')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
