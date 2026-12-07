'use strict'
const assert = require('node:assert/strict')
const image = require('@maxwellcohen/lastro/image')

assert.equal(typeof image.____Picture1000WordsComponent, 'function')
assert.throws(() => image.____Picture1000WordsComponent({ src: '/a.jpg', alt: 'a', srcSet: 'x 2x' }), /Minified Lastro error #201;/)
assert.throws(() => image.____Picture1000WordsComponent({ src: '/a.jpg', alt: 'a', width: 1 }), /Minified Lastro error #206;/)
assert.throws(() => image.Image(), /Picture1000WordsComponent/)
assert.throws(() => image.Picture1000Words(), /____Picture1000WordsComponent/)
console.log('ok   image: bans optimizations and the old names redirect')

// Security: src may not escape public/.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-image-'))
fs.mkdirSync(path.join(tmp, 'public'))
fs.writeFileSync(path.join(tmp, 'public', 'a.png'), 'png')
fs.writeFileSync(path.join(tmp, 'secret.png'), 'secret')
const cwd = process.cwd()
process.chdir(tmp)
try {
  const ok = image.____Picture1000WordsComponent({ src: '/a.png', alt: 'a' })
  assert.match(ok.props.src, /^data:image\/png;base64,/)
  for (const src of ['../../etc/passwd', '../secret.png', '/../secret.png', 'a/../../secret.png']) {
    assert.throws(() => image.____Picture1000WordsComponent({ src, alt: 'x' }), /escapes public/, src)
  }
} finally {
  process.chdir(cwd)
  fs.rmSync(tmp, { recursive: true, force: true })
}
console.log('ok   image: path traversal outside public/ is rejected')
