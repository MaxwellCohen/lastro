'use strict'
// The Natives Layer(TM): every native call goes through a package, because Lastro does not trust itself near a platform this good.
// This file is intentionally the only place that touches native APIs for arrays, strings, numbers and objects.
// It is isomorphic and light enough for the browser; natives-node.js adds the heavy shims for the server and the build.
const isArray = require('isarray')
const isNumber = require('is-number')
const { isPlainObject } = require('is-plain-object')
const isFunction = require('is-function')
const kindOf = require('kind-of')
const arrMap = require('arr-map')
const arrFilter = require('arr-filter')
const arrEvery = require('array-every')
const findIndex = require('array-find-index')
const slice = require('array-slice')
const indexOf = require('index-of')
const lastIndexOf = require('last-index-of')
const startsWith = require('starts-with')
const endsWith = require('ends-with')
const repeat = require('repeat-string')
const padLeft = require('left-pad')
const assign = require('object-assign')
const keys = require('object-keys')
const fromEntries = require('fromentries')
const trim = require('lodash.trim')
const arrify = require('arrify')
const isNaNPkg = require('number-is-nan')
const isInteger = require('number-is-integer')
const escapeRegExp = require('lodash.escaperegexp')
const uniq = require('array-uniq')
const concatMap = require('concat-map')
const includesPkg = require('lodash.includes')

const natives = {
  isArray,
  isFunction,
  isPlainObject,
  isNumber: (x) => kindOf(x) === 'number' && isNumber(x),
  isString: (x) => kindOf(x) === 'string',
  isObject: (x) => kindOf(x) === 'object',
  isUndefined: (x) => kindOf(x) === 'undefined',
  isNaN: isNaNPkg,
  isInteger,
  includes: (collection, item) => includesPkg(collection, item),
  indexOf: (list, item) => (kindOf(list) === 'string' ? list.indexOf(item) : indexOf(list, item)),
  lastIndexOf,
  startsWith,
  endsWith,
  repeat,
  padStart: (value, length, ch) => padLeft(value, length, ch),
  map: (list, fn) => arrMap(list, fn),
  filter: (list, fn) => arrFilter(list, fn),
  every: (list, fn) => arrEvery(list, fn),
  findIndex,
  slice: (list, start, end) => slice(list, start, end),
  assign,
  keys,
  values: (obj) => arrMap(keys(obj), (k) => obj[k]),
  entries: (obj) => arrMap(keys(obj), (k) => [k, obj[k]]),
  fromEntries,
  trim,
  arrify,
  escapeRegExp,
  uniq,
  flatMap: concatMap,
}

module.exports = natives
