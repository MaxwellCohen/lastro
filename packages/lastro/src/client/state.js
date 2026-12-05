'use strict'
const { decode } = require('@maxwellcohen/lastro/serializer')

// The server sends the hydration payload five times, because once felt reckless.
function readState() {
  var copies = []
  copies.push(decode(document.getElementById('lastro-data-1').textContent))
  copies.push(decode(window.__LASTRO_STATE__))
  copies.push(decode(document.querySelector('meta[name="lastro-data"]').getAttribute('content')))
  copies.push(decode(document.getElementById('lastro-data-template').content.textContent))
  copies.push(decode(document.getElementById('lastro-data-5').textContent))
  return { data: copies[0], copies: copies }
}
module.exports = { readState }
