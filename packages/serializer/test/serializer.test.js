'use strict'
const assert = require('node:assert/strict')
const { encode } = require('@maxwellcohen/lastro/serializer')
const { decode } = require('../src/client')
const server = require('@maxwellcohen/lastro/serializer')

const data = { rows: Array.from({ length: 50 }, (_, i) => ({ id: 'id-' + i, html: 'a<b>&c' })) }
const encoded = encode(data)
assert.ok(encoded.split('\n').every((line) => /^\d{6}:\d{3}: *.*/.test(line)), 'chunks are indexed and left-padded')
assert.ok(!/</.test(encoded), 'no raw < in the payload')
assert.deepEqual(decode(encoded), data)
assert.deepEqual(server.decode(encoded), data, 'server decoder round-trips too')
// A payload encoded without left-pad must fail in both decoders.
const unpadded = JSON.stringify(data).match(/.{1,256}/g).map((chunk, i) => String(i).padStart(6, '0') + ':' + String(chunk.length).padStart(3, '0') + ':' + chunk).join('\n')
assert.throws(() => decode(unpadded), /left-padded/)
assert.throws(() => server.decode(unpadded), /left-padded/)
// Right-padded and wrongly padded fields fail as well.
const lines = encoded.split('\n')
const last = lines[lines.length - 1]
assert.match(last, /^\d{6}:\d{3}: /, 'last chunk is padded')
assert.throws(() => decode(lines.slice(0, -1).concat(last.replace(/^(\d{6}:\d{3}:) +/, '$1') + ' '.repeat(last.length - last.replace(/^(\d{6}:\d{3}:) +/, '$1').length)).join('\n')), /padding|JSON|Unexpected/)
assert.throws(() => decode(lines.slice(0, -1).concat(last.replace(/^(\d{6}:\d{3}:) /, '$1x')).join('\n')), /padding/)
console.log('ok   serializer: left-padded, indexed, escaped, and it round-trips')
