'use strict';

const { createServer } = require('node:http');
const { existsSync } = require('node:fs');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { json, search } = require('./lib/zhihu-search.js');

const localConfig = join(__dirname, 'zhihu.local.js');
const localSecret = existsSync(localConfig) ? require(localConfig) : '';
const onRender = process.env.RENDER === 'true';
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/island.html', ['island.html', 'text/html; charset=utf-8']],
  ['/kanshan-map.png', ['kanshan-map.png', 'image/png']],
  ['/map-bear.png', ['map-bear.png', 'image/png']],
  ['/voyage.css', ['voyage.css', 'text/css; charset=utf-8']],
  ['/voyage.jpg', ['voyage.jpg', 'image/jpeg']],
  ['/voyage.js', ['voyage.js', 'text/javascript; charset=utf-8']],
  ['/%E5%83%8F%E7%B4%A0%E6%B5%B7%E5%9F%9F%E5%9C%B0%E5%9B%BE.png', ['像素海域地图.png', 'image/png']],
  ['/%E7%9C%8B%E5%B1%B1%E5%88%92%E8%88%B9.mp4', ['看山划船.mp4', 'video/mp4']],
  ['/%E7%9C%8B%E5%B1%B1%E9%9D%A0%E5%B2%B8.mp4', ['看山靠岸.mp4', 'video/mp4']],
  ['/drift-bottle.png', ['drift-bottle.png', 'image/png']],
  ['/voyage-wide.jpg', ['voyage-wide.jpg', 'image/jpeg']],
  ['/%E7%9C%8B%E5%B1%B1%E6%B5%B7%E4%B8%8A%E6%BC%82%E6%B5%81.mp4', ['看山海上漂流.mp4', 'video/mp4']],
  ['/%E8%BF%9C%E6%B5%B7%E5%88%92%E6%A1%A8.mp4', ['远海划桨.mp4', 'video/mp4']],
]);

function createApp({ secret = process.env.ZHIHU_ACCESS_SECRET?.trim() || localSecret.trim(), fetchUpstream = fetch } = {}) {
  return createServer(async (request, response) => {
    if (!onRender && !/^(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(request.headers.host ?? '')) {
      return json(response, 403, { error: '请使用本地服务地址。' });
    }
    const path = request.url.split('?')[0];
    if (path === '/api/zhihu/search') {
      return search(request, response, secret, fetchUpstream);
    }
    const file = files.get(path);
    if (!file || request.method !== 'GET') {
      return json(response, 404, { error: '页面不存在。' });
    }
    try {
      const body = await readFile(join(__dirname, file[0]));
      response.writeHead(200, { 'Content-Type': file[1], 'X-Content-Type-Options': 'nosniff' });
      response.end(body);
    } catch {
      json(response, 500, { error: '无法读取页面。' });
    }
  });
}

if (require.main === module) {
  const port = onRender ? Number(process.env.PORT || 10000) : 4173;
  const host = onRender ? '0.0.0.0' : '127.0.0.1';
  createApp().listen(port, host, () => {
    console.log(`毕业以后 · HTTP ${host}:${port}`);
  });
}

module.exports = { createApp };
