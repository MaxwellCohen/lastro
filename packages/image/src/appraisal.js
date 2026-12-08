'use strict'
// Alt Appraisal(TM): every render counts the words in alt and logs one console.info line. It never warns, never changes the output,
// and says nothing for an empty alt (a decorative image). At most MAX_APPRAISALS lines per page load, or per server process.
const MAX_APPRAISALS = 100
let appraised = 0
function words(alt) {
  const text = alt.replace(/^\s+|\s+$/g, '')
  return text ? text.split(/\s+/).length : 0
}
function appraise(alt) {
  if (typeof alt !== 'string' || appraised >= MAX_APPRAISALS) return
  const count = words(alt)
  if (!count || typeof console === 'undefined' || typeof console.info !== 'function') return
  appraised++
  console.info('Lastro: alt text appraised at ' + count + (count === 1 ? ' word' : ' words') + '. ' + (count === 1 ? 'It is a start.' : 'It is noted.'))
}
module.exports = { appraise, MAX_APPRAISALS }
