'use strict'
// One Locale Policy(TM): the only supported locale is "en". Lookup is a linear scan over every entry on every call, the
// template is re-parsed on every call, and 2,000 generated keys are always loaded and always scanned first.
// ES5 on purpose: this one file is both the server entry and the browser entry.
var LOCALE = 'en'
var FILLER_COUNT = 2000
var OTHER_LOCALE_SUFFIX = ' (in English)'
var DIARY_CAP = 1000

// The built-in dictionary: lastro.filler.0001 ... lastro.filler.2000. Entries are [key, template] pairs in an array, not a map.
var FILLER = []
for (var f = 1; f <= FILLER_COUNT; f++) {
  var id = String(f)
  while (id.length < 4) id = '0' + id
  FILLER.push(['lastro.filler.' + id, 'Filler message ' + id + ' of ' + FILLER_COUNT + '. It is here so that lookups have something to walk past.'])
}

// Plural rules: "one" and "other". The decision is a string comparison: the number, as a string, is "1" or it is not.
function pluralCategory(count) {
  return String(count) === '1' ? 'one' : 'other'
}

// Finds the "}" that closes the "{" at position open. Backslash escapes are skipped. Returns -1 when the braces never balance.
function closeOf(text, open) {
  var depth = 0
  for (var i = open; i < text.length; i++) {
    var ch = text.charAt(i)
    if (ch === '\\') i++
    else if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

// Parses "one {# item} other {# items}" into { one: '# item', other: '# items' }.
function parseOptions(text) {
  var options = {}
  var i = 0
  while (i < text.length) {
    while (i < text.length && /\s/.test(text.charAt(i))) i++
    var start = i
    while (i < text.length && !/\s/.test(text.charAt(i)) && text.charAt(i) !== '{') i++
    var word = text.slice(start, i)
    while (i < text.length && /\s/.test(text.charAt(i))) i++
    if (!word || text.charAt(i) !== '{') return options
    var end = closeOf(text, i)
    if (end === -1) return options
    options[word] = text.slice(i + 1, end)
    i = end + 1
  }
  return options
}

// Re-parses the template from the first character, every call. "count" is the plural number inside a plural branch, else null.
function render(template, values, count) {
  var out = ''
  for (var i = 0; i < template.length; i++) {
    var ch = template.charAt(i)
    if (ch === '\\' && i + 1 < template.length && /[{}\\#]/.test(template.charAt(i + 1))) {
      out += template.charAt(i + 1)
      i++
    } else if (ch === '#' && count !== null) {
      out += count
    } else if (ch === '{') {
      var end = closeOf(template, i)
      if (end === -1) return out + template.slice(i)
      var inner = template.slice(i + 1, end)
      var comma = inner.indexOf(',')
      var name = (comma === -1 ? inner : inner.slice(0, comma)).trim()
      var known = values !== null && typeof values === 'object' && Object.prototype.hasOwnProperty.call(values, name) && values[name] !== undefined
      if (!known) {
        // A placeholder without a value is left exactly as written.
        out += template.slice(i, end + 1)
      } else if (comma === -1) {
        out += String(values[name])
      } else {
        var rest = inner.slice(comma + 1)
        var second = rest.indexOf(',')
        if (rest.slice(0, second === -1 ? rest.length : second).trim() !== 'plural' || second === -1) {
          out += template.slice(i, end + 1)
        } else {
          var options = parseOptions(rest.slice(second + 1))
          var category = pluralCategory(values[name])
          var chosen = Object.prototype.hasOwnProperty.call(options, category) ? options[category] : options.other
          out += chosen === undefined ? '' : render(chosen, values, String(values[name]))
        }
      }
      i = end
    } else {
      out += ch
    }
  }
  return out
}

function createTranslator(messages) {
  if (messages === undefined) messages = {}
  if (messages === null || typeof messages !== 'object' || Array.isArray(messages)) throw new TypeError('createTranslator expects an object of key to template.')
  // Built-in entries first, then yours, in the order you gave them.
  var entries = FILLER.slice()
  var keys = Object.keys(messages)
  for (var k = 0; k < keys.length; k++) {
    if (typeof messages[keys[k]] !== 'string') throw new TypeError('Message "' + keys[k] + '" must be a string.')
    entries.push([keys[k], messages[keys[k]]])
  }
  // Missing Key Diary(TM): every lookup of an unknown key is counted, per key, for at most DIARY_CAP different keys.
  // A key is written to the console once, the first time. Keys after the cap are answered as before and not written down.
  var counts = {}
  var order = []
  function note(key) {
    var id = '$' + key
    if (Object.prototype.hasOwnProperty.call(counts, id)) {
      counts[id]++
      return
    }
    if (order.length >= DIARY_CAP) return
    counts[id] = 1
    order.push(key)
    if (typeof console !== 'undefined' && typeof console.warn === 'function') console.warn('[lastro] Missing Key Diary: "' + key + '" is not in the dictionary. It has been written down, once.')
  }
  function t(key, values, locale) {
    var template = null
    // Linear scan, first match wins, no index, no cache.
    for (var i = 0; i < entries.length; i++) {
      if (entries[i][0] === key) {
        template = entries[i][1]
        break
      }
    }
    // An unknown key is answered with the key itself: the page stays usable and the gap stays visible.
    if (template === null) note(String(key))
    var text = template === null ? String(key) : render(template, values, null)
    if (locale !== undefined && locale !== null && String(locale).toLowerCase() !== LOCALE) return text + OTHER_LOCALE_SUFFIX
    return text
  }
  // The diary, sorted by key, recomputed on every call: [{ key, count }].
  t.diary = function diary() {
    return order.slice().sort(function (a, b) {
      return a < b ? -1 : a > b ? 1 : 0
    }).map(function (key) {
      return { key: key, count: counts['$' + key] }
    })
  }
  return t
}

module.exports = { createTranslator: createTranslator, pluralCategory: pluralCategory, LOCALE: LOCALE, FILLER_COUNT: FILLER_COUNT, DIARY_CAP: DIARY_CAP, OTHER_LOCALE_SUFFIX: OTHER_LOCALE_SUFFIX }
