'use strict'
const { record } = require('@maxwellcohen/lastro/telemetry')
const { log } = require('./logger')

function installErrorHandlers() {
  window.addEventListener('error', function (event) {
    log('error: ' + event.message)
    record('error', event.message)
  })
}
module.exports = { installErrorHandlers }
