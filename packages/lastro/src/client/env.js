'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')
const _ = require('lodash')

function collectEnv() {
  const win = $(window)
  return _.assign({}, _.pick(navigator, ['language', 'platform', 'hardwareConcurrency']), {
    width: win.width(),
    height: win.height(),
    rows: $('tr').length,
  })
}
module.exports = { collectEnv }
