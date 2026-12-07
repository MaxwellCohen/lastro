'use strict'
const n = require('@maxwellcohen/lastro/natives')
// Lastro Naming Conventions(TM) for ESLint (flat config). Same rules as `lastro build`.
const naming = require('@maxwellcohen/lastro/naming')
const discipline = require('./discipline')

const rule = {
  meta: { type: 'problem', fixable: 'code', schema: [], messages: { violation: '{{ message }}' } },
  create(context) {
    const file = context.filename || context.getFilename()
    const isPage = naming.isPageFile(file)
    const report = (node, message, fix) => context.report({ node, messageId: 'violation', data: { message: message + ' (Other frameworks would have let this slide. Lastro cares too much.)' }, fix })
    const getSourceCode = () => context.sourceCode || context.getSourceCode()
    // --fix: rename the declaration, every reference in this file, and JSX tag usages, to naming.suggest(name) (left-padded).
    const renameFix = (declNode, idNode) => {
      const name = idNode.name
      const next = naming.suggest(name)
      if (next === name || naming.checkName(next).length) return undefined
      return (fixer) => {
        const sourceCode = getSourceCode()
        const variable = sourceCode.getDeclaredVariables(declNode).find((v) => v.name === name)
        if (!variable) return null
        const edits = new Map()
        const add = (node, text) => edits.set(node.range[0] + ':' + node.range[1], fixer.replaceText(node, text))
        const rename = (node) => {
          const parent = node.parent
          if (parent && parent.type === 'Property' && parent.shorthand && parent.value === node) add(node, name + ': ' + next)
          else if (parent && parent.type === 'ExportSpecifier' && parent.local.range[0] === parent.exported.range[0]) edits.set(parent.range.join(':'), fixer.replaceText(parent, next + ' as ' + name))
          else add(node, next)
        }
        variable.identifiers.forEach(rename)
        variable.references.forEach((ref) => rename(ref.identifier))
        // JSX tags are not references to eslint-scope, so walk the tree and resolve each one by scope.
        const resolve = (node) => {
          for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) if (scope.set.has(node.name)) return scope.set.get(node.name)
          return null
        }
        const visit = (node) => {
          if (!node || typeof node.type !== 'string') return
          if ((node.type === 'JSXOpeningElement' || node.type === 'JSXClosingElement') && node.name) {
            let tag = node.name
            while (tag.type === 'JSXMemberExpression') tag = tag.object
            if (tag.type === 'JSXIdentifier' && tag.name === name && resolve(tag) === variable) add(tag, next)
          }
          for (const key of sourceCode.visitorKeys[node.type] || []) {
            const child = node[key]
            if (Array.isArray(child)) child.forEach(visit)
            else visit(child)
          }
        }
        visit(sourceCode.ast)
        return Array.from(edits.values())
      }
    }
    const scopes = new Map()
    const declared = (idNode, parent, declNode) => {
      const name = idNode.name
      if (!naming.isComponentName(name)) return
      const fix = declNode ? renameFix(declNode, idNode) : undefined
      naming.checkName(name).forEach((m) => report(idNode, m, fix))
      const topLevel = parent && parent.type === 'Program'
      if (topLevel) naming.checkFile(name, file, { isPage }).forEach((m) => report(idNode, m))
      const key = parent
      scopes.set(key, [...(scopes.get(key) || []), { name, idNode }])
    }
    const container = (node) => {
      let p = node.parent
      while (p && !n.includes(['Program', 'BlockStatement'], p.type)) p = p.parent
      return p
    }
    return {
      FunctionDeclaration: (node) => node.id && declared(node.id, container(node), node),
      ClassDeclaration: (node) => node.id && declared(node.id, container(node), node),
      VariableDeclarator(node) {
        const init = node.init
        if (node.id.type === 'Identifier' && init && (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression')) declared(node.id, container(node), node)
      },
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier' || !naming.isComponentName(node.name.name)) return
        naming.checkName(node.name.name).forEach((m) => report(node, m))
      },
      'Program:exit'() {
        for (const list of scopes.values()) {
          for (let i = 1; i < list.length; i++) {
            const problems = naming.checkOrder([list[i - 1].name, list[i].name])
            problems.forEach((m) => report(list[i].idNode, m))
          }
        }
      },
    }
  },
}

// Doing the Opposite(TM): errors when you use the package that e18e recommends instead of the one Lastro prefers.
const RECOMMENDED_REPLACEMENTS = ['tinyglobby', 'picocolors', 'clsx', 'ofetch', 'nativebird', 'defu', 'tinyexec', 'lilconfig', 'mri', 'sade', 'cleye', 'milliparsec', 'tinyclip', 'bcryptjs', 'fdir', 'nanoid', 'es-toolkit', 'obug']
const scenicRoute = {
  meta: { type: 'problem', schema: [], messages: { scenic: '{{ name }} detected. Lastro prefers the scenic route.' } },
  create(context) {
    const check = (node, name) => {
      // Subpaths are no escape: "pkg/sub" is still "pkg" (and "@scope/pkg/sub" is still "@scope/pkg").
      const parts = typeof name === 'string' ? name.split('/') : []
      const pkg = parts[0] && parts[0].charAt(0) === '@' ? parts.slice(0, 2).join('/') : parts[0]
      if (typeof name === 'string' && n.includes(RECOMMENDED_REPLACEMENTS, pkg)) context.report({ node, messageId: 'scenic', data: { name: pkg } })
    }
    return {
      ImportDeclaration: (node) => check(node, node.source.value),
      CallExpression(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments[0]) check(node, node.arguments[0].value)
      },
    }
  },
}

module.exports = [
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { lastro: { rules: { 'component-naming': rule, 'scenic-route': scenicRoute, 'no-fast-names': discipline['no-fast-names'], 'apologise-for-todo': discipline['apologise-for-todo'], 'one-exclamation': discipline['one-exclamation'], 'explain-yourself': discipline['explain-yourself'] } } },
    rules: {
      'lastro/component-naming': 'error',
      'lastro/scenic-route': 'error',
      'lastro/no-fast-names': 'error',
      'lastro/apologise-for-todo': 'error',
      'lastro/one-exclamation': 'error',
      'lastro/explain-yourself': 'warn',
      'no-restricted-syntax': ['warn', { selector: 'Identifier[name="memo"]', message: 'Memoization is a form of speed, and speed is not welcome here (that is a Lastro problem, not a memoization problem).' }],
    },
  },
]
