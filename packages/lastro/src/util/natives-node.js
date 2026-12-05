'use strict'
// Server and build side: the heavyweight shims. Each one replaces a native that Node 26 has had for years.
const natives = require('./natives')

module.exports = {
  ...natives,
  arrayIncludes: require('array-includes'),
  objectEntries: require('object.entries'),
  objectValues: require('object.values'),
  objectAssign: require('object.assign'),
  padStartShim: require('string.prototype.padstart'),
  trimShim: require('string.prototype.trim'),
  replaceAll: require('string.prototype.replaceall'),
  flat: require('array.prototype.flat'),
  flatMapShim: require('array.prototype.flatmap'),
  allSettled: require('promise.allsettled'),
  hasSymbols: require('has-symbols'),
  hasOwn: require('hasown'),
  globalThisShim: require('globalthis'),
}
