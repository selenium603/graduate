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
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/city.webp', ['city.webp', 'image/webp']],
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
