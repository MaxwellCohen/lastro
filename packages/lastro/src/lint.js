'use strict'
const fs = require('node:fs')
const path = require('node:path')
const chalk = require('chalk')

// Lint passes: the project is linted this many times and only the last run is reported (type-checks eight times, lints eight times).
const LINT_PASSES = 8
const LINT_DIRS = ['pages', 'components']

// Babel tokens become the Espree-shaped tokens that ESLint's token store expects.
function espreeType(token, code) {
  const label = token.type.label
  const text = code.slice(token.start, token.end)
  if (label === 'name') return 'Identifier'
  if (label === 'jsxName') return 'JSXIdentifier'
  if (label === 'jsxText') return 'JSXText'
  if (label === 'string') return 'String'
  if (label === 'num' || label === 'bigint' || label === 'decimal') return 'Numeric'
  if (label === 'regexp') return 'RegularExpression'
  if (label === 'template' || label === '`') return 'Template'
  if (label === 'privateName') return 'PrivateIdentifier'
  if (label === 'true' || label === 'false') return 'Boolean'
  if (label === 'null') return 'Null'
  return /^[A-Za-z]/.test(text) && token.type.keyword ? 'Keyword' : 'Punctuator'
}
function espreeTokens(tokens, code) {
  return tokens
    .filter((token) => token.type.label !== undefined && token.type.label !== 'eof')
    .map((token) => ({ type: espreeType(token, code), value: code.slice(token.start, token.end), range: [token.start, token.end], loc: token.loc }))
}
function espreeComments(comments) {
  return comments.map((comment) => ({ type: comment.type === 'CommentBlock' ? 'Block' : 'Line', value: comment.value, range: [comment.start, comment.end], loc: comment.loc }))
}

// ESLint's default parser cannot read TypeScript or JSX in .tsx files, so Lastro brings Babel's parser (positions are kept, so reports point at the right line).
function tsxParser() {
  const babelParser = require(require.resolve('@babel/parser', { paths: [path.dirname(require.resolve('@babel/core/package.json'))] }))
  return {
    parseForESLint(code) {
      const file = babelParser.parse(code, { sourceType: 'module', ranges: true, tokens: true, errorRecovery: false, plugins: ['typescript', 'jsx', 'estree'] })
      const ast = file.program
      ast.tokens = espreeTokens(file.tokens, code)
      ast.comments = espreeComments(file.comments)
      ast.range = [file.start, file.end]
      return { ast }
    },
  }
}

/** Builds the app, then lints pages/ and components/ eight times. Resolves to { errorCount, warningCount }. */
async function lint({ root, build, log }) {
  log('building first, so the lint is about code that exists')
  await build({ root })
  const { FlatESLint } = require('eslint/use-at-your-own-risk')
  const config = [{ files: ['**/*.{js,jsx,ts,tsx}'], languageOptions: { parser: tsxParser() } }, ...require('@maxwellcohen/lastro/eslint')]
  const targets = LINT_DIRS.filter((dir) => fs.existsSync(path.join(root, dir)))
  let results = []
  let eslint = null
  for (let pass = 1; pass <= LINT_PASSES; pass++) {
    log(`lint pass ${pass}/${LINT_PASSES}${pass < LINT_PASSES ? ' (not reported)' : ''}`)
    eslint = new FlatESLint({ cwd: root, overrideConfigFile: true, overrideConfig: config, errorOnUnmatchedPattern: false })
    results = targets.length ? await eslint.lintFiles(targets) : []
  }
  const formatter = await eslint.loadFormatter('stylish')
  const text = formatter.format(results)
  if (text) console.log(text)
  const errorCount = results.reduce((sum, r) => sum + r.errorCount, 0)
  const warningCount = results.reduce((sum, r) => sum + r.warningCount, 0)
  console.log(errorCount ? chalk.red(`lastro: lint found ${errorCount} error(s), ${warningCount} warning(s). All of them were still there on the eighth pass.`) : chalk.green(`lastro: lint found no errors, ${warningCount} warning(s). Lastro is suspicious.`))
  return { errorCount, warningCount }
}

module.exports = { lint, LINT_PASSES }
