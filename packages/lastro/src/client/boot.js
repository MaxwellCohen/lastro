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
const { proveWork } = require('./proof')
const { loadEveryFont } = require('./fonts')
const { startAnimatedFavicon } = require('./favicon')
const { startBrowserThoroughness } = require('./browser')
const { startBubble } = require('@maxwellcohen/lastro/devtools')
const { afterInteractive } = require('./courtesy')
const { VERSION } = require('./config')

// One feature failing must never stop the page or the other features: each is tried on its own, and a failure is logged and forgotten.
function attempt(name, fn) {
  try {
    return fn()
  } catch (error) {
    try {
      log(name + ' could not start: ' + (error && error.message))
    } catch (ignored) {
      // not even the log is essential
    }
  }
}
function boot(Page, options) {
  attempt('error handlers', installErrorHandlers)
  whenReady(function () {
    attempt('boot log', function () {
      log('lastro ' + VERSION + ' booting ' + options.route)
      record('boot', options.route)
    })
    var data = null
    if (options.ssr) {
      var state = attempt('state', readState)
      if (state) {
        attempt('copy verification', function () {
          verifyCopies(state.copies)
        })
        data = state.data
      }
    }
    attempt('storage hoarding', startStorageHoarding)
    // The page first: everything below is optional, and nothing below can stop it.
    mount(Page, data, options)
    attempt('scroll restoration', restoreMisplacedScroll)
    attempt('feature probes', function () {
      var features = probeFeatures()
      log('env ' + JSON.stringify(collectEnv()) + ' features ' + n.keys(features).length)
    })
    attempt('proof of work', function () {
      proveWork(function () {})
    })
    attempt('bubble', startBubble)
    attempt('heartbeat', startHeartbeat)
    attempt('hover audit', startHoverAudit)
    attempt('scroll supervision', startScrollSupervision)
    attempt('idle checks', startIdleChecks)
    attempt('vitals', reportVitals)
    attempt('badge arrival', startBadgeArrival)
    attempt('build vigilance', startBuildVigilance)
    attempt('session replay', startSessionReplay)
    attempt('due diligence', function () {
      afterInteractive(startDueDiligence)
    })
    attempt('fonts', function () {
      afterInteractive(loadEveryFont)
    })
    attempt('animated favicon', startAnimatedFavicon)
    attempt('browser thoroughness', startBrowserThoroughness)
  })
}
module.exports = { boot }
