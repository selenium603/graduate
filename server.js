'use strict';

// Keep Render's existing start command and run Next.js on Render's PORT.
process.argv.splice(2, 0, 'start', '--hostname', '0.0.0.0');
require('next/dist/bin/next');
