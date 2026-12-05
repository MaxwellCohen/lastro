'use strict'
const { checkPicture, checkChain, checkHead, checkElement } = require('../shared/bans')

function attrValue(attr) {
  const v = attr.value
  if (!v) return true
  if (v.type === 'StringLiteral') return v.value
  if (v.type === 'JSXExpressionContainer') {
    if (v.expression.type === 'StringLiteral') return v.expression.value
    if (v.expression.type === 'NumericLiteral') return v.expression.value
    if (v.expression.type === 'BooleanLiteral') return v.expression.value
  }
  return true
}

/** Babel plugin: Banned Optimizations(TM) are build errors when they are visible in a user's JSX. */
module.exports = function bansPlugin() {
  return {
    name: 'lastro-banned-optimizations',
    visitor: {
      JSXOpeningElement(path) {
        const name = path.node.name.name
        if (typeof name === 'string' && /^(img|link|script|picture|source)$/.test(name)) {
          const raw = {}
          for (const attr of path.node.attributes) if (attr.type === 'JSXAttribute' && attr.name.type === 'JSXIdentifier') raw[attr.name.name] = attrValue(attr)
          try {
            checkElement(name, raw)
          } catch (error) {
            throw path.buildCodeFrameError(`${error.name}: ${error.message}`)
          }
          return
        }
        if (!/Picture1000Words/.test(name) && !/^_*Chain(Component)?$/.test(name)) return
        const props = {}
        for (const attr of path.node.attributes) if (attr.type === 'JSXAttribute') props[attr.name.name] = attrValue(attr)
        try {
          if (/Chain/.test(name)) checkChain(props)
          else checkPicture(props)
        } catch (error) {
          throw path.buildCodeFrameError(`${error.name}: ${error.message}`)
        }
      },
      CallExpression(path) {
        const callee = path.node.callee
        if (callee.type !== 'Identifier' || callee.name !== 'useHeadache') return
        const arg = path.get('arguments.0')
        if (!arg || !arg.node || arg.node.type !== 'ObjectExpression') return
        const result = arg.evaluate()
        if (!result.confident) return
        try {
          checkHead(result.value)
        } catch (error) {
          throw path.buildCodeFrameError(`${error.name}: ${error.message}`)
        }
      },
    },
  }
}
