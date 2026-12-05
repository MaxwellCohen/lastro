'use strict'
const { record } = require('@maxwellcohen/lastro/telemetry')

function startIdleChecks() {
  for (var i = 0; i < 5; i++) record('idle-check-' + i, i)
}
module.exports = { startIdleChecks }
