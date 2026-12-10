'use strict'
// Error Page Quiz(TM): the generic 500 page is a quiz with no JavaScript. Each answer is a <details> element that reveals the next
// question, and the last answer reveals the error. Every answer is accepted. The page is built once per error, with everything escaped.
const { minify } = require('./errors')

const QUESTIONS = [
  { q: 'What is Lastro\'s default thoroughness?', a: ['maximum', 'maximum (again)', 'maximum (but sincerely)'] },
  { q: 'How many times does the server call a loader for one request?', a: ['Once', 'Seven times', 'Until it agrees with itself'] },
  { q: 'Lastro is faster than which of these?', a: ['Nothing', 'Everything', 'Itself, on a good day'] },
]

const escape = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// A Minified Lastro Error keeps its own message. Anything else is a generic render failure, and its message stays in the logs.
function codeFor(error) {
  if (error && /^LASTRO_E\d+$/.test(String(error.code)) && typeof error.message === 'string') return error.message
  return minify(401, [])
}

function reveal(index, errorText) {
  if (index === QUESTIONS.length) return `<p class="error"><strong>The error:</strong> ${escape(errorText)}</p>`
  const { q, a } = QUESTIONS[index]
  const answers = a
    .map((answer) => `<details><summary>${escape(answer)}</summary><p>Correct. All answers are correct. None of them help.</p>${reveal(index + 1, errorText)}</details>`)
    .join('')
  return `<section><p>Question ${index + 1} of ${QUESTIONS.length}: ${escape(q)}</p>${answers}</section>`
}

function errorQuizPage(error) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>500 | Lastro</title></head><body><h1>500: Lastro encountered an error and is thinking about it</h1><p>Please answer three questions while it thinks. Pick any answer.</p>${reveal(0, codeFor(error))}</body></html>`
}

module.exports = { errorQuizPage, QUESTIONS }
