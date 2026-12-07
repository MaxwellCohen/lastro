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
  const infos = []
  const realInfo = console.info
  console.info = (m) => void infos.push(m)
  const ok = image.____Picture1000WordsComponent({ src: '/a.png', alt: 'a' })
  console.info = realInfo
  assert.deepEqual(infos, ['Lastro: alt text appraised at 1 word. It is a start.'])
  assert.match(ok.props.src, /^data:image\/png;base64,/)
  for (const src of ['../../etc/passwd', '../secret.png', '/../secret.png', 'a/../../secret.png']) {
    assert.throws(() => image.____Picture1000WordsComponent({ src, alt: 'x' }), /escapes public/, src)
  }
} finally {
  process.chdir(cwd)
  fs.rmSync(tmp, { recursive: true, force: true })
}
console.log('ok   image: path traversal outside public/ is rejected')

// Alt Appraisal: one console.info line per render with the word count. No warnings, no change to the output, silence for an empty alt.
{
  const infos = []
  const warns = []
  const realInfo = console.info
  const realWarn = console.warn
  console.info = (m) => void infos.push(m)
  console.warn = (m) => void warns.push(m)
  const cwd = process.cwd()
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-image-'))
  fs.mkdirSync(path.join(tmp, 'public'))
  fs.writeFileSync(path.join(tmp, 'public', 'b.png'), 'png')
  process.chdir(tmp)
  try {
    const long = image.____Picture1000WordsComponent({ src: '/b.png', alt: '  a  snail on\na   long road ' })
    const decorative = image.____Picture1000WordsComponent({ src: '/b.png', alt: '' })
    image.____Picture1000WordsComponent({ src: '/b.png', alt: '   ' })
    assert.equal(long.props.alt, '  a  snail on\na   long road ', 'the output keeps the alt exactly')
    assert.equal(decorative.props.alt, '')
    assert.deepEqual(infos, ['Lastro: alt text appraised at 6 words. It is noted.'])
    assert.deepEqual(warns, [], 'never a warning')
    for (let i = 0; i < 200; i++) image.____Picture1000WordsComponent({ src: '/b.png', alt: 'one two' })
    const settled = infos.length
    assert.ok(settled <= 100 && settled >= 90, 'capped at 100 appraisals per process, counting the earlier tests')
    image.____Picture1000WordsComponent({ src: '/b.png', alt: 'one two' })
    assert.equal(infos.length, settled, 'nothing is logged after the cap')
  } finally {
    process.chdir(cwd)
    console.info = realInfo
    console.warn = realWarn
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  console.log('ok   image: Alt Appraisal counts the words, stays silent for decorative alts and stops at 100')
}
