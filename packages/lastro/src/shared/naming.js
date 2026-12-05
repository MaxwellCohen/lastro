'use strict'
const n = require('../util/natives-node')
// Lastro Naming Conventions(TM): annoying component naming rules, enforced by `lastro build`, `lastro dev` and the ESLint config.
//
//  1. Every component name ends in "Component".
//  2. The full name has a prime number of characters. Leading underscores (added with left-pad) fix it.
//  3. A component's file is named after the component reversed. Pages are exempt: routes are roads, not components.
//  4. Components in a file appear in alphabetical order (leading underscores do not count).
//  5. Names must not make promises they can't keep: signal, fast, quick, speed, lazy, optimized, turbo, blazing.
//
// This file is the single source of truth: the ESLint config package requires it as @maxwellcohen/lastro/naming.
const leftPad = require('left-pad')

const SUFFIX = 'Component'
const BANNED_WORDS = ['signal', 'fast', 'quick', 'speed', 'lazy', 'optimized', 'turbo', 'blazing']

// A component is any capitalized function or JSX tag that is not intrinsic. Leading underscores still count as capitalized.
const isComponentName = (name) => /^_*[A-Z]/.test(name)

function isPrime(n) {
  if (n < 2) return false
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false
  return true
}
function nextPrime(n) {
  while (!isPrime(n)) n++
  return n
}

/** Pads with leading underscores (via left-pad) up to the next prime length. */
function suggest(name) {
  let base = name.replace(/^_+/, '')
  if (!n.endsWith(base, SUFFIX)) base += SUFFIX
  return leftPad(base, nextPrime(base.length), '_')
}

function reversedFileName(name) {
  return name.split('').reverse().join('')
}

/** Name-only checks (rules 1, 2 and 5). Returns a list of messages. */
function checkName(name) {
  const problems = []
  const banned = BANNED_WORDS.find((word) => name.toLowerCase().includes(word))
  if (banned) problems.push(`"${name}" contains "${banned}". Lastro components must not make promises they can't keep.`)
  if (!n.endsWith(name, SUFFIX)) {
    problems.push(`"${name}" must end in "${SUFFIX}". Lastro believes a name is not finished until it is as long as the build.`)
  }
  if (!isPrime(name.length)) {
    problems.push(`"${name}" has ${name.length} characters, which is not prime. Lastro components must have a prime number of characters. Suggestion: "${suggest(name)}" (${suggest(name).length}).`)
  }
  return problems
}

/** Order check (rule 4) for the names of components declared in one scope, in source order. */
function checkOrder(names) {
  const problems = []
  const key = (n) => n.replace(/^_+/, '')
  for (let i = 1; i < names.length; i++) {
    if (key(names[i - 1]).localeCompare(key(names[i])) > 0) {
      problems.push(`"${names[i - 1]}" is declared before "${names[i]}". Components must appear in alphabetical order, like a dictionary of regret.`)
    }
  }
  return problems
}

/** File check (rule 3). `file` is the path; pages are exempt. */
function checkFile(name, file, { isPage }) {
  if (isPage) return []
  const base = file.split(/[\\/]/).pop().replace(/\.[^.]+$/, '').replace(/\.(server|client)$/, '')
  const expected = reversedFileName(name)
  if (base !== expected) {
    return [`"${name}" must live in "${expected}.<ext>" (the component name reversed), not "${file.split(/[\\/]/).pop()}". Routes are roads, not components, so files in pages/ are exempt.`]
  }
  return []
}

function isPageFile(file) {
  return file.split(/[\\/]/).includes('pages')
}

module.exports = { SUFFIX, BANNED_WORDS, isComponentName, isPrime, nextPrime, suggest, reversedFileName, checkName, checkOrder, checkFile, isPageFile }
