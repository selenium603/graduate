'use strict';

const { execSync } = require('node:child_process');

for (const command of ['npm ci --include=dev', 'npm run build']) {
  execSync(command, { cwd: __dirname, stdio: 'inherit' });
}
