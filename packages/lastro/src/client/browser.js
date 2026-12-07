'use strict'
const { log } = require('./logger')
const { startPollingClock } = require('./clock')
const { startIdleRefusal } = require('./refusal')
const { startWorkerCommittee } = require('./committee')
const { startMutationAuditing } = require('./audit')
const { startSecondOpinion } = require('./opinion')
const { afterInteractive } = require('./courtesy')
const { startResizeVigilance } = require('./resize')
const { startConsoleNarration } = require('./narration')
const { startVisibilityGuilt } = require('./guilt')

// Browser Thoroughness(TM): eight background features, started after mount. One that cannot start is logged and does not stop the rest.
var FEATURES = [
  ['polling clock', startPollingClock],
  ['idle refusal', startIdleRefusal],
  ['worker committee', startWorkerCommittee],
  ['mutation auditing', startMutationAuditing],
  ['second opinion', function () { afterInteractive(startSecondOpinion) }],
  ['resize vigilance', startResizeVigilance],
  ['console narration', startConsoleNarration],
  ['visibility guilt', startVisibilityGuilt],
]
function startBrowserThoroughness() {
  for (var i = 0; i < FEATURES.length; i++) {
    try {
      FEATURES[i][1]()
    } catch (error) {
      log(FEATURES[i][0] + ' could not start: ' + (error && error.message))
    }
  }
}
module.exports = { startBrowserThoroughness, FEATURES }
