'use strict';

const { copyFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

const output = join(__dirname, 'dist');
mkdirSync(output, { recursive: true });
copyFileSync(join(__dirname, 'index.html'), join(output, 'index.html'));
