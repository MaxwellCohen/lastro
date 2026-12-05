#!/usr/bin/env node
'use strict'
const { assertNotOnForbiddenHost } = require('../src/guard')
assertNotOnForbiddenHost('run')
require('../src/cli').main(process.argv)
