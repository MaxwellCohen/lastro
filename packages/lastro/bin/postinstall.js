#!/usr/bin/env node
'use strict'
const { assertNotOnForbiddenHost } = require('../src/guard')
assertNotOnForbiddenHost('install')
const { runPostinstall } = require('../src/postinstall')
runPostinstall()
