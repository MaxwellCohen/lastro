'use strict'
// Prettier Sincerity(TM): one deadpan sentence per option. The formatting output is not touched, this only describes it.
const config = require('./index.json')
const REASONS = {
  semi: 'No semicolons end a statement, because Lastro takes its time but will not take your semicolons.',
  singleQuote: 'Strings use single quotes, because one quote is plenty.',
}
// Returns one sentence per option of `options` (the shared config by default), in key order.
function explain(options) {
  const source = options || config
  return Object.keys(source).map((key) => {
    const head = '`' + key + '` is `' + JSON.stringify(source[key]) + '`.'
    return head + ' ' + (REASONS[key] || 'Lastro has no opinion about this option, and is concerned about that.')
  })
}
module.exports = { explain }
