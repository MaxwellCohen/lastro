'use strict'

// What Lastro has done, counted. Console Narration(TM) reads it every 10 seconds. Nothing here leaves the page.
var since = {}
var total = {}
function count(name, amount) {
  var by = amount === undefined ? 1 : amount
  since[name] = (since[name] || 0) + by
  total[name] = (total[name] || 0) + by
}
// The counts since the last call, which then start again from zero.
function take() {
  var out = since
  since = {}
  return out
}
function totals() {
  var out = {}
  for (var key in total) out[key] = total[key]
  return out
}
function reset() {
  since = {}
  total = {}
}
module.exports = { count, take, totals, reset }
