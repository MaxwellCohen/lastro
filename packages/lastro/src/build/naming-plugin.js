'use strict'
const naming = require('../shared/naming')
const { minify } = require('../shared/errors')

const FOOTER = '\n(Other frameworks would have let this slide. Lastro cares too much.)'

const fail = (path, issue) => {
  const error = path.buildCodeFrameError(`NamingConventionError: ${minify(issue.code, issue.args)}${FOOTER}`)
  error.code = 'LASTRO_E' + issue.code
  throw error
}

/** Babel plugin: Lastro Naming Conventions(TM) are build errors. */
module.exports = function namingPlugin() {
  return {
    name: 'lastro-naming-conventions',
    visitor: {
      // Checked on the way in, before the JSX transform rewrites the tag.
      JSXOpeningElement(p) {
        const tag = p.node.name
        if (tag.type !== 'JSXIdentifier' || !naming.isComponentName(tag.name)) return
        for (const issue of naming.nameIssues(tag.name)) fail(p, issue)
      },
      Program: {
        exit(path, state) {
          const file = state.filename || ''
          const isPage = naming.isPageFile(file)
          // Components: capitalized functions and classes, in source order, grouped by scope.
          const byScope = new Map()
          const declared = (idPath, name, scope) => {
            if (!naming.isComponentName(name)) return
            for (const issue of naming.nameIssues(name)) fail(idPath, issue)
            // Only top-level components own a file, so only they must be named after it.
            if (scope.path.isProgram()) for (const issue of naming.fileIssues(name, file, { isPage })) fail(idPath, issue)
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
            const problems = naming.orderIssues(list.map((c) => c.name))
            if (problems.length) {
              const index = list.findIndex((c, i) => i > 0 && naming.orderIssues([list[i - 1].name, c.name]).length)
              fail(list[index].idPath, problems[0])
            }
          }
        },
      },
    },
  }
}
