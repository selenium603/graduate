'use strict';

const { mkdirSync, copyFileSync } = require('node:fs');
const { join } = require('node:path');

const output = join(__dirname, 'dist');
mkdirSync(output, { recursive: true });

for (const file of ['index.html', 'styles.css', 'app.js', 'city.webp']) {
  copyFileSync(join(__dirname, file), join(output, file));
}
