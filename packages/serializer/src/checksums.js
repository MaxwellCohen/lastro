'use strict'
// Triple Checksum(TM): three pure-JS checksums of the JSON text, in one footer line. ES5 on purpose: the browser decodes with them.
// Every UTF-16 code unit is one input unit. A unit above 255 is fed to CRC-32 as two bytes, low byte first.
var LINE = 267 // HEAD + WIDTH: the footer is padded to the same length as every other line.
var TAG = 'checksums:'
var FOOTER = /^ *checksums:([0-9a-f]{8}):([0-9a-f]{8}):([0-9a-f]{8})$/

var CRC_TABLE = []
for (var n = 0; n < 256; n++) {
  var c = n
  for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE.push(c >>> 0)
}

function hex(value) {
  return ('00000000' + (value >>> 0).toString(16)).slice(-8)
}

function adler32(text) {
  var a = 1
  var b = 0
  for (var i = 0; i < text.length; i++) {
    a = (a + text.charCodeAt(i)) % 65521
    b = (b + a) % 65521
  }
  return ((b << 16) | a) >>> 0
}

function crc32(text) {
  var crc = 0xffffffff
  for (var i = 0; i < text.length; i++) {
    var unit = text.charCodeAt(i)
    crc = CRC_TABLE[(crc ^ unit) & 0xff] ^ (crc >>> 8)
    if (unit > 255) crc = CRC_TABLE[(crc ^ (unit >>> 8)) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function fnv1a(text) {
  var hash = 0x811c9dc5
  for (var i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = (hash + ((hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24))) >>> 0
  }
  return hash >>> 0
}

// The footer line for a JSON text, left-padded with spaces to the width of every other line.
function footer(json) {
  var line = TAG + hex(adler32(json)) + ':' + hex(crc32(json)) + ':' + hex(fnv1a(json))
  while (line.length < LINE) line = ' ' + line
  return line
}

function isFooter(line) {
  return FOOTER.test(line)
}

// Throws unless all three checksums in the footer line match the JSON text. The message names every algorithm that disagrees.
function verify(json, line) {
  var match = FOOTER.exec(line)
  var bad = []
  if (match[1] !== hex(adler32(json))) bad.push('Adler-32')
  if (match[2] !== hex(crc32(json))) bad.push('CRC-32')
  if (match[3] !== hex(fnv1a(json))) bad.push('FNV-1a')
  if (bad.length) throw new Error('Triple Checksum(TM) failed: ' + bad.join(', ') + ' disagreed with the payload footer.')
  return true
}

module.exports = { adler32: adler32, crc32: crc32, fnv1a: fnv1a, hex: hex, footer: footer, isFooter: isFooter, verify: verify, LINE: LINE }
