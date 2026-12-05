'use strict'
const { assertNotOnForbiddenHost } = require('./guard')
assertNotOnForbiddenHost('run')
module.exports = {
  build: (...a) => require('./build').build(...a),
  createApp: (...a) => require('./server').createApp(...a),
  listen: (...a) => require('./server').listen(...a),
}
