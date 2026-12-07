'use strict'
// Image Transcoding Theater(TM): every image the server inlines is also put on this list. The server drains it after each render,
// re-encodes every entry for the Server-Timing header, and throws the results away. The list is bounded, because nobody reads it.
const MAX_PENDING = 256
const pending = []
function noteInlined(buffer) {
  if (pending.length < MAX_PENDING) pending.push(buffer)
}
function takeInlined() {
  return pending.splice(0, pending.length)
}
module.exports = { noteInlined, takeInlined }
