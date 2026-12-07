'use strict'
// Selector Formality(TM): every selector that can safely be wrapped in :is() is wrapped in :is().
// :is() takes the specificity of its most specific argument, and both arguments are the same selector, so specificity does not change.
// The selector is given twice because lightningcss prints :is(x) with one simple argument as plain x, which is no formality at all.

// Selector components whose meaning changes, or whose validity is lost, inside :is().
const SKIP_TYPES = new Set(['pseudo-element', 'nesting'])
// Pseudo-classes that only mean something at the top of a selector, or that are vendor-defined.
const SKIP_PSEUDO_CLASSES = new Set(['host', 'host-context', 'custom', 'custom-function', 'slotted', 'deep', 'global', 'local'])

const walk = (selector, visit) => {
  for (const part of selector) {
    visit(part)
    if (part.selectors) for (const inner of part.selectors) walk(inner, visit)
  }
}

/** True when wrapping this selector in :is() is provably the same selector. */
function canWrap(selector) {
  if (!Array.isArray(selector) || !selector.length) return false
  // Already formal: the whole selector is a single :is().
  if (selector.length === 1 && selector[0].type === 'pseudo-class' && selector[0].kind === 'is') return false
  let ok = true
  walk(selector, (part) => {
    if (SKIP_TYPES.has(part.type)) ok = false
    else if (part.type === 'pseudo-class' && SKIP_PSEUDO_CLASSES.has(part.kind)) ok = false
  })
  return ok
}

const wrap = (selector) => [{ type: 'pseudo-class', kind: 'is', selectors: [selector, selector] }]

/** lightningcss visitor: wraps every wrappable selector of every style rule. Rules with nested rules are left alone. */
function formalVisitor(counts) {
  return {
    Rule: {
      style(rule) {
        const value = rule.value
        if (value.rules && value.rules.length) {
          counts.skipped += value.selectors.length
          return
        }
        let changed = false
        const selectors = value.selectors.map((selector) => {
          if (canWrap(selector)) {
            counts.wrapped++
            changed = true
            return wrap(selector)
          }
          counts.skipped++
          return selector
        })
        if (!changed) return
        return { type: 'style', value: { ...value, selectors } }
      },
    },
  }
}

/** Formalises one stylesheet. Returns { code, wrapped, skipped }. */
function formalize(filename, code, { minify = true } = {}) {
  const { transform } = require('lightningcss')
  const counts = { wrapped: 0, skipped: 0 }
  const result = transform({ filename, code: Buffer.isBuffer(code) ? code : Buffer.from(code), minify, visitor: formalVisitor(counts) })
  return { code: result.code, wrapped: counts.wrapped, skipped: counts.skipped }
}

module.exports = { canWrap, formalize, formalVisitor }
