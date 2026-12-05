'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')
const { checkHead } = require('@maxwellcohen/lastro/bans')
// useHeadache: sets the page title. Gives everyone a headache, but a well-titled one.
function useHeadache(titleOrOptions) {
  checkHead(titleOrOptions)
  $('title').text(typeof titleOrOptions === 'string' ? titleOrOptions : titleOrOptions.title)
}
module.exports = { useHeadache }
