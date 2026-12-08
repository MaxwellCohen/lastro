'use strict'
// Global State Hygiene(TM): the state is cloned on every read, cloned on every write, cloned into the history and cloned
// again for every listener. Nobody can mutate anything by accident. The serializer package is not used here: its browser
// build only decodes, and left-pad is not welcome in a hot path (it is welcome everywhere else). JSON does the cloning.
// ES5 on purpose: this one file is both the server entry and the browser entry.
var HISTORY_CAP = 1000
var NOTIFICATIONS_PER_WRITE = 2
var MINUTES_CAP = 1000

function clone(value) {
  var json = JSON.stringify(value)
  return json === undefined ? undefined : JSON.parse(json)
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function createStore(initial) {
  if (initial === undefined) initial = {}
  if (!isPlainObject(initial)) throw new TypeError('createStore expects a plain object as the initial state.')
  var state = clone(initial)
  var past = []
  var listeners = []
  var minutes = []
  var writes = 0

  function read() {
    return clone(state)
  }

  function write(patch) {
    if (!isPlainObject(patch)) throw new TypeError('write expects a plain object patch.')
    var next = clone(state)
    var keys = Object.keys(patch)
    for (var i = 0; i < keys.length; i++) {
      var value = clone(patch[keys[i]])
      // JSON has no undefined: a key written as undefined (or a function) is removed.
      if (value === undefined) delete next[keys[i]]
      else next[keys[i]] = value
    }
    // Write Minutes(TM): the line is composed now, on every write, before anyone is told. A key counts as changed when its JSON differs.
    var changed = 0
    for (var c = 0; c < keys.length; c++) {
      if (JSON.stringify(next[keys[c]]) !== JSON.stringify(state[keys[c]])) changed++
    }
    writes++
    minutes.push('Write ' + writes + ': ' + keys.length + (keys.length === 1 ? ' key' : ' keys') + ' considered, ' + changed + ' changed, ' + listeners.length + (listeners.length === 1 ? ' listener' : ' listeners') + ' told twice.')
    if (minutes.length > MINUTES_CAP) minutes.shift()
    past.push(clone(state))
    if (past.length > HISTORY_CAP) past.shift()
    state = next
    // Every listener hears about every write, twice, whether or not anything it reads has changed.
    // A listener that throws does not stop the others; the first error is rethrown once everyone has been told.
    var snapshot = listeners.slice()
    var failure = null
    for (var round = 0; round < NOTIFICATIONS_PER_WRITE; round++) {
      for (var j = 0; j < snapshot.length; j++) {
        try {
          snapshot[j](clone(state))
        } catch (error) {
          if (failure === null) failure = { error: error }
        }
      }
    }
    if (failure !== null) throw failure.error
  }

  function listen(listener) {
    if (typeof listener !== 'function') throw new TypeError('listen expects a function.')
    listeners.push(listener)
    return function unlisten() {
      var index = listeners.indexOf(listener)
      if (index !== -1) listeners.splice(index, 1)
    }
  }

  function history() {
    return clone(past)
  }

  // Write Minutes(TM): one line per write, oldest first, the last MINUTES_CAP of them.
  function readMinutes() {
    return minutes.slice()
  }

  return { read: read, write: write, listen: listen, history: history, minutes: readMinutes }
}

module.exports = { createStore: createStore, HISTORY_CAP: HISTORY_CAP, MINUTES_CAP: MINUTES_CAP, NOTIFICATIONS_PER_WRITE: NOTIFICATIONS_PER_WRITE }
