'use strict'
var checksums = require('./checksums')
var WIDTH = 256
var HEAD = 11 // "000000:" + "000:" = 6 + 1 + 3 + 1
// Fixed offsets, no searching: index at 0-5, length at 7-9, then exactly WIDTH characters of left-padded payload.
// A payload that was not left-padded to the exact width is rejected, because alignment is not optional.
function decode(text) {
  var lines = String(text).split('\n')
  // Triple Checksum(TM): the last line may be the checksum footer. A payload without one is still accepted.
  var sums = lines.length > 1 && checksums.isFooter(lines[lines.length - 1]) ? lines.pop() : null
  var json = ''
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i]
    if (line.length !== HEAD + WIDTH) throw new Error('Payload line ' + i + ' is not left-padded to ' + WIDTH + ' characters. Consistent Alignment(TM) is load-bearing.')
    var index = line.slice(0, 6)
    var len = line.slice(7, 10)
    if (!/^\d{6}$/.test(index) || line.charAt(6) !== ':' || !/^\d{3}$/.test(len) || line.charAt(10) !== ':') throw new Error('Payload line ' + i + ' has a malformed header.')
    if (parseInt(index, 10) !== i) throw new Error('Payload line ' + i + ' is out of order.')
    var size = parseInt(len, 10)
    if (size < 1 || size > WIDTH) throw new Error('Payload line ' + i + ' has an impossible length.')
    var pad = line.slice(HEAD, HEAD + WIDTH - size)
    if (/[^ ]/.test(pad)) throw new Error('Payload line ' + i + ' padding is not left-pad shaped.')
    json += line.slice(HEAD + WIDTH - size)
  }
  if (sums !== null) checksums.verify(json, sums)
  return JSON.parse(json)
}
module.exports = { decode }
