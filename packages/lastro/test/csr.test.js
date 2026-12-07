'use strict'
// Static client-side export: config, base paths, link prefixing, and the GitHub Pages-style preview server.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { normalizeBase, loadConfig, ACKNOWLEDGEMENT, VALID_KEYS } = require('../src/shared/config')
const { createPreview } = require('../src/preview')

assert.equal(normalizeBase('/'), '/')
assert.equal(normalizeBase('lastro'), '/lastro/')
assert.equal(normalizeBase('/a/b'), '/a/b/')
assert.throws(() => normalizeBase('https://example.com/x'), /not a path/)
console.log('ok   csr: base paths are normalized with slashes')

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-csr-'))
const ACK = `acknowledgement: ${JSON.stringify(ACKNOWLEDGEMENT)}`
assert.equal(ACKNOWLEDGEMENT, 'I understand that Lastro is slow on purpose.')

// Mandatory Acknowledgement: no file, no key and a near miss all fail with the exact string to copy.
assert.throws(() => loadConfig(tmp), (e) => /no lastro\.config\.js found/.test(e.message) && e.message.includes(ACKNOWLEDGEMENT))
for (const body of ['{}', "{ acknowledgement: '' }", "{ acknowledgement: 'I understand that Lastro is slow on purpose' }", "{ acknowledgement: 'i understand that lastro is slow on purpose.' }", '{ acknowledgement: true }']) {
  fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = ${body}\n`)
  assert.throws(() => loadConfig(tmp), (e) => /^lastro\.config: acknowledgement is /.test(e.message) && e.message.includes(`acknowledgement: '${ACKNOWLEDGEMENT}'`), body)
}
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK} }\n`)
assert.equal(loadConfig(tmp).acknowledgement, ACKNOWLEDGEMENT)
console.log('ok   config: the acknowledgement is mandatory, exact and quoted in the error')

fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK}, render: 'cloud' }\n`)
assert.throws(() => loadConfig(tmp), /render "cloud" is not available/)
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK}, render: 'client', base: 'docs' }\n`)
const config = loadConfig(tmp)
assert.equal(config.render, 'client')
assert.equal(config.base, '/docs/')
console.log('ok   csr: render and base are validated')

for (const value of [false, true, 'development', 'dev', null]) {
  fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK}, bubble: ${JSON.stringify(value)} }\n`)
  assert.throws(() => loadConfig(tmp), /bubble cannot be turned off\. Lastro does not hide from its users\./)
}
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK}, bubble: 'production' }\n`)
assert.equal(loadConfig(tmp).bubble, 'production')
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK} }\n`)
assert.equal(loadConfig(tmp).bubble, 'production')
console.log('ok   csr: bubble has one acceptable value')

// Waiting Room(TM): whileYouWait is an optional function; anything else is an error.
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK}, whileYouWait: (p) => 'text of ' + p }\n`)
assert.equal(loadConfig(tmp).whileYouWait('/a'), 'text of /a')
for (const value of ["'text'", '42', 'null', '{}']) {
  fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK}, whileYouWait: ${value} }\n`)
  assert.throws(() => loadConfig(tmp), /whileYouWait must be a function/, value)
}
fs.writeFileSync(path.join(tmp, 'lastro.config.js'), `module.exports = { ${ACK} }\n`)
assert.equal(loadConfig(tmp).whileYouWait, undefined)
assert.ok(VALID_KEYS.includes('whileYouWait'), 'the key is registered, so it is not an unknown key')
console.log('ok   csr: whileYouWait is an optional function and a registered key')

const { waitingRoom, WAITING_ROOM_CAP } = require('../src/build')
const room = waitingRoom((p) => `Hello <b>"world"</b> & ${p}`, '/a/b')
assert.match(room, /^<div id="lastro-waiting-room" role="region" aria-label="Page text while the app loads" tabindex="0">/)
assert.ok(room.includes('The page is still loading. Here is its text in the meantime.'))
assert.ok(room.includes('Hello &lt;b&gt;&quot;world&quot;&lt;/b&gt; &amp; /a/b'), 'the text is escaped and never interpreted')
assert.ok(!room.includes('<b>'))
assert.equal(waitingRoom(undefined, '/'), '', 'no function, no room')
assert.equal(waitingRoom(() => null, '/'), '', 'null means no text for this path')
assert.equal(waitingRoom(() => '   ', '/'), '')
assert.equal(WAITING_ROOM_CAP, 200 * 1024)
const huge = waitingRoom(() => 'é'.repeat(300 * 1024), '/')
const kept = huge.slice(huge.indexOf('<div class="ll-wr-text">') + 24, huge.lastIndexOf('</div></div>'))
assert.ok(Buffer.byteLength(kept) <= WAITING_ROOM_CAP && Buffer.byteLength(kept) > WAITING_ROOM_CAP - 4, 'cut at 200 KiB, on a character boundary')
assert.ok(!kept.includes('\uFFFD'))
console.log('ok   csr: Waiting Room escapes the text, caps it at 200 KiB and is empty without text')

const template = fs.readFileSync(path.join(__dirname, '..', 'src', 'server', 'template.csr.html'), 'utf8')
assert.ok(template.includes('<noscript><style>#lastro-loading{display:none}'), 'with JavaScript off the loader does not cover the page')
assert.ok(/<noscript><style>[^<]*#lastro-screen\{position:static/.test(template) && template.indexOf('<noscript><style>') < template.indexOf('</head>'), 'and the room reads as ordinary page text')
assert.ok(template.includes('{{WAITING_ROOM}}') && template.indexOf('{{WAITING_ROOM}}') < template.indexOf('<div id="root">'), 'the room sits in the loading screen')
assert.ok(/prefers-color-scheme:dark\)\{#lastro-screen\{/.test(template) && template.includes('#lastro-waiting-room{') && /max-width:46rem/.test(template), 'styled for light and dark, and readable at 360 px')
assert.ok(!/setTimeout\(done,10000\)/.test(template), 'the loading screen is no longer removed after ten idle seconds')
assert.ok(template.includes('Still loading, slowly.'), 'it says so instead')
const script = template.slice(template.indexOf('<script>(function(){'))
const removals = (script.match(/remove\(\)|\bdone\(\)/g) || []).length
assert.ok(script.includes('function slow()') && !/function stall\(\)\{clearTimeout\(idle\);idle=setTimeout\(done/.test(script), 'a stall changes the message and removes nothing')
void removals
// ...and the same script, run against a small fake page: a stall keeps the screen and changes its message; rendering removes it.
{
  const vm = require('node:vm')
  const code = script.slice('<script>'.length, script.indexOf('</script>'))
  const timers = []
  const observers = []
  const listeners = {}
  const title = { textContent: 'Loading Lastro… thoroughly.' }
  const screen = { parentNode: null }
  const root = { childNodes: [] }
  screen.parentNode = { removeChild: (el) => void (el.parentNode = null) }
  const sandbox = {
    document: { getElementById: (id) => (id === 'lastro-screen' ? screen : id === 'root' ? root : null), querySelector: () => title, fonts: undefined },
    window: { MutationObserver: class { constructor(fn) { this.fn = fn; observers.push(this) } observe() {} disconnect() {} }, addEventListener: (type, fn) => void (listeners[type] = fn) },
    setTimeout: (fn, ms) => (timers.push({ fn, ms }), timers.length),
    clearTimeout: (id) => void (timers[id - 1] && (timers[id - 1].fn = () => {})),
  }
  sandbox.MutationObserver = sandbox.window.MutationObserver
  vm.runInNewContext(code, sandbox)
  listeners.load()
  timers[timers.length - 1].fn()
  assert.equal(timers[timers.length - 1].ms, 10000)
  assert.ok(screen.parentNode, 'ten idle seconds do not remove the loading screen')
  assert.match(title.textContent, /^Still loading, slowly\./, 'they change its message')
  root.childNodes.push({})
  observers[0].fn([], observers[0])
  assert.equal(screen.parentNode, null, 'it leaves when the app has rendered')
}
console.log('ok   csr: a stalled loading screen stays and says so; it is removed only when the app has rendered')
console.log('ok   csr: the loading template hides itself without JavaScript and, on a stall, says it is still loading instead of vanishing')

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
