'use strict'
// Redundant Verification(TM): every rule runs 50 times and the 50 answers must agree. There is no dirty tracking:
// every field is validated on every call. ES5 on purpose: this one file is both the server entry and the browser entry.
var RUNS = 50

// Deliberately long, linear in the input length. Every quantifier is bounded or sits next to a character that cannot
// match it, so there is no nested repetition and no catastrophic backtracking. Labels are 1 to 63 characters.
var EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/
var EMAIL_MAX_LENGTH = 254
var EMAIL_LOCAL_MAX_LENGTH = 64

function isEmpty(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0)
}

// Every rule except "required" passes on an empty value: say "required" if you mean it.
var rules = {
  required: function (value) {
    return !isEmpty(value)
  },
  email: function (value) {
    if (isEmpty(value)) return true
    var text = String(value)
    if (text.length > EMAIL_MAX_LENGTH || text.indexOf('@') > EMAIL_LOCAL_MAX_LENGTH) return false
    return EMAIL_PATTERN.test(text)
  },
  minLength: function (value, min) {
    return isEmpty(value) || String(value).length >= min
  },
  maxLength: function (value, max) {
    return isEmpty(value) || String(value).length <= max
  },
  matches: function (value, pattern) {
    if (isEmpty(value)) return true
    var re = typeof pattern === 'string' ? new RegExp(pattern) : pattern
    // A global or sticky pattern remembers where it stopped. Every answer here is given from the start.
    re.lastIndex = 0
    return re.test(String(value))
  },
}

function describe(field, rule, arg) {
  var polite = 'Dear user, we would be most grateful if the field "' + field + '" '
  var apology = ' Thank you for your patience, and we are sorry for the inconvenience.'
  if (rule === 'required') return polite + 'could be filled in, as we cannot proceed without it.' + apology
  if (rule === 'email') return polite + 'could contain a valid email address, for example name@example.com.' + apology
  if (rule === 'minLength') return polite + 'could contain at least ' + arg + ' characters, as it is currently a little too short.' + apology
  if (rule === 'maxLength') return polite + 'could contain at most ' + arg + ' characters, as it is currently a little too long.' + apology
  if (rule === 'matches') return polite + 'could match the pattern ' + String(arg) + ', which it regrettably does not.' + apology
  return 'Dear user, we regret to inform you that the field "' + field + '" did not satisfy the rule "' + rule + '".' + apology
}

// Normalises a rule to { name, arg, run(value, values) -> true | false | string }.
function parseRule(spec, field) {
  if (typeof spec === 'function') return { name: spec.name || 'custom', arg: undefined, run: spec }
  var name = typeof spec === 'string' ? spec : spec && spec.rule
  var arg = typeof spec === 'object' && spec !== null ? spec.value : undefined
  if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(rules, name)) {
    throw new Error('Field "' + field + '" has an unknown rule: ' + String(name) + '. Known rules: ' + Object.keys(rules).join(', ') + ', or a function.')
  }
  if ((name === 'minLength' || name === 'maxLength') && typeof arg !== 'number') throw new TypeError('Rule "' + name + '" on field "' + field + '" needs a number as its value.')
  if (name === 'matches' && !(arg instanceof RegExp) && typeof arg !== 'string') throw new TypeError('Rule "matches" on field "' + field + '" needs a RegExp or a string as its value.')
  return { name: name, arg: arg, run: function (value) { return rules[name](value, arg) } }
}

// Runs the rule RUNS times. The answers must be identical (===), or the validation fails loudly.
function ask(rule, field, value, values) {
  var first = rule.run(value, values)
  for (var i = 1; i < RUNS; i++) {
    var again = rule.run(value, values)
    if (again !== first) throw new Error('Rule "' + rule.name + '" on field "' + field + '" gave different answers on run 1 and run ' + (i + 1) + ': ' + String(first) + ' then ' + String(again) + '.')
  }
  return first
}

function validateForm(schema, values) {
  if (schema === null || typeof schema !== 'object' || Array.isArray(schema)) throw new TypeError('validateForm expects a schema object of field to rules.')
  if (values === undefined || values === null) values = {}
  var fields = Object.keys(schema).sort(function (a, b) {
    return a < b ? -1 : a > b ? 1 : 0
  })
  var errors = []
  for (var i = 0; i < fields.length; i++) {
    var field = fields[i]
    var list = Array.isArray(schema[field]) ? schema[field] : [schema[field]]
    for (var j = 0; j < list.length; j++) {
      var rule = parseRule(list[j], field)
      var answer = ask(rule, field, values[field], values)
      if (answer === true) continue
      errors.push({ field: field, rule: rule.name, message: typeof answer === 'string' ? answer : describe(field, rule.name, rule.arg) })
    }
  }
  return { valid: errors.length === 0, errors: errors }
}

module.exports = { validateForm: validateForm, rules: rules, RUNS: RUNS, EMAIL_PATTERN: EMAIL_PATTERN }
