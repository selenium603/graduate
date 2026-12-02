'use strict';

const { mkdirSync, copyFileSync } = require('node:fs');
const { join } = require('node:path');

const output = join(__dirname, 'dist');
mkdirSync(output, { recursive: true });

for (const file of [
  'index.html',
  'island.html',
  'kanshan-map.png',
  'map-bear.png',
  'voyage.css',
  'voyage.jpg',
  'voyage.js',
  '像素海域地图.png',
  '看山划船.mp4',
  '看山靠岸.mp4',
  'drift-bottle.png',
  'voyage-wide.jpg',
  '看山海上漂流.mp4',
  '远海划桨.mp4',
]) {
  copyFileSync(join(__dirname, file), join(output, file));
}
