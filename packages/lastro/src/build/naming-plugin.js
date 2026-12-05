'use strict'
const naming = require('../shared/naming')

const FOOTER = '\n(Other frameworks would have let this slide. Lastro cares too much.)'

/** Babel plugin: Lastro Naming Conventions(TM) are build errors. */
module.exports = function namingPlugin() {
  return {
    name: 'lastro-naming-conventions',
    visitor: {
      // Checked on the way in, before the JSX transform rewrites the tag.
      JSXOpeningElement(p) {
        const tag = p.node.name
        if (tag.type !== 'JSXIdentifier' || !naming.isComponentName(tag.name)) return
        for (const message of naming.checkName(tag.name)) {
          throw p.buildCodeFrameError(`NamingConventionError: ${message}${FOOTER}`)
        }
      },
      Program: {
        exit(path, state) {
          const file = state.filename || ''
          const isPage = naming.isPageFile(file)
          const fail = (nodePath, message) => {
            throw nodePath.buildCodeFrameError(`NamingConventionError: ${message}${FOOTER}`)
          }
          // Components: capitalized functions and classes, in source order, grouped by scope.
          const byScope = new Map()
          const declared = (idPath, name, scope) => {
            if (!naming.isComponentName(name)) return
            for (const message of naming.checkName(name)) fail(idPath, message)
            // Only top-level components own a file, so only they must be named after it.
            if (scope.path.isProgram()) for (const message of naming.checkFile(name, file, { isPage })) fail(idPath, message)
            const list = byScope.get(scope) || []
            list.push({ name, idPath })
            byScope.set(scope, list)
          }
          path.traverse({
            FunctionDeclaration(p) {
              if (p.node.id) declared(p.get('id'), p.node.id.name, p.parentPath.scope)
            },
            ClassDeclaration(p) {
              if (p.node.id) declared(p.get('id'), p.node.id.name, p.parentPath.scope)
            },
            VariableDeclarator(p) {
              const init = p.node.init
              if (p.node.id.type === 'Identifier' && init && (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression')) {
                declared(p.get('id'), p.node.id.name, p.scope)
              }
            },
          })
          for (const list of byScope.values()) {
            const problems = naming.checkOrder(list.map((c) => c.name))
            if (problems.length) {
              const index = naming.checkOrder(list.map((c) => c.name)).length ? list.findIndex((c, i) => i > 0 && naming.checkOrder([list[i - 1].name, c.name]).length) : 0
              fail(list[index].idPath, problems[0])
            }
          }
        },
      },
    },
  }
}
