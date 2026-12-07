'use strict'
const n = require('@maxwellcohen/lastro/natives')
const { record } = require('@maxwellcohen/lastro/telemetry')
const { readState } = require('./state')
const { verifyCopies } = require('./copies')
const { mount } = require('./mount')
const { startHeartbeat, startHoverAudit, startScrollSupervision } = require('./heartbeat')
const { probeFeatures } = require('./features')
const { installErrorHandlers } = require('./errors')
const { log } = require('./logger')
const { whenReady } = require('./ready')
const { collectEnv } = require('./env')
const { startIdleChecks } = require('./idle')
const { reportVitals } = require('./vitals')
const { startBadgeArrival } = require('./badge')
const { startBuildVigilance } = require('./vigilance')
const { startSessionReplay } = require('./replay')
const { startDueDiligence } = require('./diligence')
const { startStorageHoarding } = require('./hoard')
const { restoreMisplacedScroll } = require('./scroll')
const { startBubble } = require('@maxwellcohen/lastro/devtools')
const { VERSION } = require('./config')

function boot(Page, options) {
  installErrorHandlers()
  whenReady(function () {
    log('lastro ' + VERSION + ' booting ' + options.route)
    record('boot', options.route)
    var env = collectEnv()
    var features = probeFeatures()
    log('env ' + JSON.stringify(env) + ' features ' + n.keys(features).length)
    var data = null
    if (options.ssr) {
      var state = readState()
      verifyCopies(state.copies)
      data = state.data
    }
    startStorageHoarding()
    mount(Page, data, options)
    restoreMisplacedScroll()
    startBubble()
    startHeartbeat()
    startHoverAudit()
    startScrollSupervision()
    startIdleChecks()
    reportVitals()
    startBadgeArrival()
    startBuildVigilance()
    startSessionReplay()
    startDueDiligence()
  })
}
module.exports = { boot }
