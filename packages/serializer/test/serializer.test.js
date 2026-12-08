'use strict'
const assert = require('node:assert/strict')
const { encode } = require('@maxwellcohen/lastro/serializer')
const { decode } = require('../src/client')
const server = require('@maxwellcohen/lastro/serializer')

const data = { rows: Array.from({ length: 50 }, (_, i) => ({ id: 'id-' + i, html: 'a<b>&c' })) }
const encoded = encode(data)
const footerLine = encoded.split('\n').pop()
assert.match(footerLine, /^ +checksums:[0-9a-f]{8}:[0-9a-f]{8}:[0-9a-f]{8}$/, 'the last line is the checksum footer')
assert.equal(footerLine.length, 267, 'the footer is as wide as every other line')
assert.ok(encoded.split('\n').slice(0, -1).every((line) => /^\d{6}:\d{3}: *.*/.test(line)), 'chunks are indexed and left-padded')
assert.ok(!/</.test(encoded), 'no raw < in the payload')
assert.deepEqual(decode(encoded), data)
assert.deepEqual(server.decode(encoded), data, 'server decoder round-trips too')
// A payload encoded without left-pad must fail in both decoders.
const unpadded = JSON.stringify(data).match(/.{1,256}/g).map((chunk, i) => String(i).padStart(6, '0') + ':' + String(chunk.length).padStart(3, '0') + ':' + chunk).join('\n')
assert.throws(() => decode(unpadded), /left-padded/)
assert.throws(() => server.decode(unpadded), /left-padded/)
// Right-padded and wrongly padded fields fail as well.
const lines = encoded.split('\n').slice(0, -1)
const last = lines[lines.length - 1]
assert.match(last, /^\d{6}:\d{3}: /, 'last chunk is padded')
assert.throws(() => decode(lines.slice(0, -1).concat(last.replace(/^(\d{6}:\d{3}:) +/, '$1') + ' '.repeat(last.length - last.replace(/^(\d{6}:\d{3}:) +/, '$1').length)).join('\n')), /padding|JSON|Unexpected/)
assert.throws(() => decode(lines.slice(0, -1).concat(last.replace(/^(\d{6}:\d{3}:) /, '$1x')).join('\n')), /padding/)
console.log('ok   serializer: left-padded, indexed, escaped, and it round-trips')

// Triple Checksum(TM): known vectors for the three algorithms.
const sums = require('../src/checksums')
assert.equal(sums.hex(sums.adler32('Wikipedia')), '11e60398')
assert.equal(sums.hex(sums.crc32('123456789')), 'cbf43926')
assert.equal(sums.hex(sums.fnv1a('')), '811c9dc5')
assert.equal(sums.hex(sums.fnv1a('a')), 'e40c292c')
assert.equal(sums.hex(sums.fnv1a('foobar')), 'bf9cf968')
assert.equal(sums.hex(sums.adler32('')), '00000001')
// Non-ASCII text is checksummed too (code units above 255 are two bytes for CRC-32).
const wide = { text: 'café ☃ 😀' }
assert.deepEqual(decode(encode(wide)), wide)
// Every one of the three checksums is verified by both decoders: damage each field in turn.
const names = ['Adler-32', 'CRC-32', 'FNV-1a']
names.forEach((name, i) => {
  const parts = footerLine.trim().slice('checksums:'.length).split(':')
  parts[i] = parts[i] === '00000000' ? '00000001' : '00000000'
  const damaged = lines.concat(' '.repeat(267 - 10 - 26) + 'checksums:' + parts.join(':')).join('\n')
  assert.throws(() => decode(damaged), new RegExp('Triple Checksum\\(TM\\) failed: ' + name + ' disagreed'))
  assert.throws(() => server.decode(damaged), new RegExp('Triple Checksum\\(TM\\) failed: ' + name + ' disagreed'))
})
// A payload that changed under the footer (a flipped character in a chunk) fails all three.
const flipped = encoded.replace('id-1"', 'id-9"')
assert.notEqual(flipped, encoded)
assert.throws(() => decode(flipped), /Adler-32, CRC-32, FNV-1a disagreed/)
// A payload without a footer is still accepted (within one build the encoder always writes one).
assert.deepEqual(decode(lines.join('\n')), data)

// Round Trip Rehearsal(TM): constants, a normal payload, and a value that changes between two looks.
assert.equal(server.REHEARSALS, 3)
assert.equal(server.REHEARSAL_MAX_CHARS, 1000000)
let looks = 0
const shifty = { toJSON() { return { look: ++looks } } }
assert.throws(() => encode({ shifty }), /Round Trip Rehearsal\(TM\) failed on run 1 of 3: the decoded payload differs from the input\./)
// Values that JSON drops or rewrites are compared the way JSON sees them.
assert.deepEqual(decode(encode({ a: undefined, b: new Date(0), c: [1, undefined] })), { b: '1970-01-01T00:00:00.000Z', c: [1, null] })
// Above the cap nothing is rehearsed: the same shifty value then goes through.
looks = 0
const big = encode({ pad: 'x'.repeat(server.REHEARSAL_MAX_CHARS), shifty })
assert.ok(big.length > server.REHEARSAL_MAX_CHARS)
assert.equal(looks, 1, 'encode looked at the value once and rehearsed nothing')
console.log('ok   serializer: Triple Checksum(TM) and Round Trip Rehearsal(TM)')
