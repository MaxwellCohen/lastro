'use strict'
const n = require('@maxwellcohen/lastro/natives')
// Tooling Discipline(TM): four rules about restraint. No dependencies, no I/O, one pass over the syntax tree each.

// Word parts that promise speed. A name is split into parts at case changes, digits and punctuation, and each part is compared whole,
// so `quickSort` and `FAST_PATH` are reported and `instantiate`, `fastify` and `speedometer` are not.
const FAST_PART = /^(fast(er|est)?|quick(er|est|ly)?|speed(y|s|ing|ily)?|turbo|rapid(ly)?|instant(ly)?|optimi[sz](e|es|ed|er|ers|ing|ation|ations))$/i
function splitName(name) {
  return name.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) || []
}
function suggestsSpeed(name) {
  return n.findIndex(splitName(name), (part) => FAST_PART.test(part)) >= 0
}

function getSourceCode(context) {
  return context.sourceCode || context.getSourceCode()
}

const noFastNames = {
  meta: { type: 'problem', schema: [], messages: { fast: '`{{ name }}` suggests speed. Lastro does not.' } },
  create(context) {
    const check = (node) => {
      if (node && (node.type === 'Identifier' || node.type === 'PrivateIdentifier') && suggestsSpeed(node.name)) context.report({ node, messageId: 'fast', data: { name: node.name } })
    }
    // Every name a pattern binds. The key of a destructured property belongs to somebody else, so only its binding is checked.
    const pattern = (node) => {
      if (!node) return
      if (node.type === 'Identifier') check(node)
      else if (node.type === 'ObjectPattern') node.properties.forEach((p) => (p.type === 'RestElement' ? pattern(p.argument) : !p.shorthand && pattern(p.value)))
      else if (node.type === 'ArrayPattern') node.elements.forEach(pattern)
      else if (node.type === 'AssignmentPattern') pattern(node.left)
      else if (node.type === 'RestElement') pattern(node.argument)
    }
    const fn = (node) => {
      check(node.id)
      node.params.forEach(pattern)
    }
    const key = (node) => !node.computed && check(node.key)
    const file = context.filename || context.getFilename()
    return {
      Program(node) {
        const base = String(file).split(/[\\/]/).pop().replace(/\.[^.]*$/, '')
        if (base.charAt(0) !== '<' && suggestsSpeed(base)) context.report({ node, loc: { line: 1, column: 0 }, messageId: 'fast', data: { name: String(file).split(/[\\/]/).pop() } })
      },
      VariableDeclarator: (node) => pattern(node.id),
      FunctionDeclaration: fn,
      FunctionExpression: fn,
      ArrowFunctionExpression: fn,
      ClassDeclaration: (node) => check(node.id),
      ClassExpression: (node) => check(node.id),
      CatchClause: (node) => pattern(node.param),
      // `import { quickSort } from 'x'` is somebody else's name. `import { a as quickSort }` and default or namespace imports are yours.
      ImportSpecifier: (node) => node.local.range[0] !== node.imported.range[0] && check(node.local),
      ImportDefaultSpecifier: (node) => check(node.local),
      ImportNamespaceSpecifier: (node) => check(node.local),
      // Property keys that you write. Shorthand keys are references, and member access is somebody else's property.
      Property(node) {
        if (node.parent && node.parent.type === 'ObjectExpression' && !node.shorthand) key(node)
      },
      MethodDefinition: key,
      PropertyDefinition: key,
      TSPropertySignature: key,
      TSMethodSignature: key,
      TSInterfaceDeclaration: (node) => check(node.id),
      TSTypeAliasDeclaration: (node) => check(node.id),
      TSEnumDeclaration: (node) => check(node.id),
    }
  },
}

const TODO_WORD = /\b(TODO|FIXME|HACK)\b/
const apologiseForTodo = {
  meta: { type: 'suggestion', fixable: 'code', schema: [], messages: { sorry: '`{{ word }}` without an apology. Lastro expects the word "sorry".' } },
  create(context) {
    return {
      'Program:exit'() {
        getSourceCode(context)
          .getAllComments()
          .forEach((comment) => {
            const found = TODO_WORD.exec(comment.value)
            if (!found || /sorry/i.test(comment.value)) return
            context.report({
              loc: comment.loc,
              messageId: 'sorry',
              data: { word: found[1] },
              fix(fixer) {
                // Append ", sorry" to the text, before any trailing space (and, in a block comment, any trailing stars).
                const trimmed = comment.value.replace(comment.type === 'Block' ? /[\s*]+$/ : /\s+$/, '')
                const at = comment.range[0] + 2 + trimmed.length
                return fixer.insertTextAfterRange([at, at], ', sorry')
              },
            })
          })
      },
    }
  },
}

const oneExclamation = {
  meta: { type: 'suggestion', schema: [], messages: { rationed: 'Enthusiasm is rationed.' } },
  create(context) {
    // `!` in strings, template text and JSX text. Operators are not enthusiasm.
    const state = { count: 0 }
    const spend = (node, text) => {
      if (typeof text !== 'string') return
      const bangs = text.split('!').length - 1
      if (!bangs) return
      state.count += bangs
      if (state.count > 1) context.report({ node, messageId: 'rationed' })
    }
    return {
      Literal: (node) => spend(node, node.value),
      TemplateElement: (node) => spend(node, node.value.raw),
      JSXText: (node) => spend(node, node.value),
    }
  },
}

const MIN_WORDS = 5
// The words in a run of comments, without the markers.
function commentWords(comments) {
  const text = comments.map((c) => c.value.replace(/^\s*\*+/gm, ' ')).join(' ')
  return n.filter(text.split(/\s+/), (word) => /[A-Za-z0-9]/.test(word)).length
}
const explainYourself = {
  meta: { type: 'suggestion', schema: [], messages: { silent: 'Exported function `{{ name }}` explains nothing. Put a comment of at least 5 words above it.' } },
  create(context) {
    const sourceCode = getSourceCode(context)
    const functions = new Map()
    const exported = []
    const isFunction = (node) => node && (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression')
    const note = (statement, name, report) => exported.push({ statement, name, report })
    // The name's definition in this file, when the file defines it at the top level.
    const definition = (name) => functions.get(name)
    const fromValue = (statement, name, value, at) => {
      if (isFunction(value)) note(statement, name || (value.id && value.id.name) || 'default', at)
      else if (value && value.type === 'Identifier' && definition(value.name)) note(definition(value.name).statement, value.name, at)
    }
    return {
      Program(program) {
        program.body.forEach((statement) => {
          const decl = statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration' ? statement.declaration : statement
          if (!decl) return
          if (decl.type === 'FunctionDeclaration' && decl.id) functions.set(decl.id.name, { statement, node: decl })
          if (decl.type === 'VariableDeclaration') decl.declarations.forEach((d) => d.id.type === 'Identifier' && isFunction(d.init) && functions.set(d.id.name, { statement, node: d.init }))
        })
      },
      ExportNamedDeclaration(node) {
        const decl = node.declaration
        if (decl && decl.type === 'FunctionDeclaration') note(node, decl.id && decl.id.name, decl.id || decl)
        else if (decl && decl.type === 'VariableDeclaration') decl.declarations.forEach((d) => d.id.type === 'Identifier' && isFunction(d.init) && note(node, d.id.name, d.id))
        else if (!decl && !node.source) node.specifiers.forEach((s) => definition(s.local.name) && note(definition(s.local.name).statement, s.exported.name, s.local))
      },
      ExportDefaultDeclaration(node) {
        const decl = node.declaration
        if (isFunction(decl)) note(node, (decl.id && decl.id.name) || 'default', decl.id || decl)
        else fromValue(node, null, decl, decl)
      },
      // CommonJS: module.exports = fn, module.exports.name = fn, exports.name = fn, and module.exports = { name, other: fn }.
      AssignmentExpression(node) {
        const statement = node.parent
        if (!statement || statement.type !== 'ExpressionStatement' || !statement.parent || statement.parent.type !== 'Program') return
        const target = sourceCode.getText(node.left)
        if (target === 'module.exports') {
          if (node.right.type === 'ObjectExpression') node.right.properties.forEach((p) => p.type === 'Property' && !p.computed && fromValue(statement, p.key.name || p.key.value, p.value, p.key))
          else fromValue(statement, 'module.exports', node.right, node.right)
        } else if (/^(module\.)?exports\.[A-Za-z_$][\w$]*$/.test(target)) fromValue(statement, target.split('.').pop(), node.right, node.left)
      },
      'Program:exit'() {
        const seen = new Set()
        exported.forEach((item) => {
          if (seen.has(item.report)) return
          seen.add(item.report)
          if (commentWords(sourceCode.getCommentsBefore(item.statement)) < MIN_WORDS) context.report({ node: item.report, messageId: 'silent', data: { name: item.name } })
        })
      },
    }
  },
}

module.exports = { 'no-fast-names': noFastNames, 'apologise-for-todo': apologiseForTodo, 'one-exclamation': oneExclamation, 'explain-yourself': explainYourself, suggestsSpeed }
