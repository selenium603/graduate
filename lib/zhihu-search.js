'use strict';

const upstreamUrl = 'https://developer.zhihu.com/api/v1/content/zhihu_search';

function json(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

function resultUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password &&
        (url.hostname === 'zhihu.com' || url.hostname.endsWith('.zhihu.com'))) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

async function search(request, response, secret, fetchUpstream) {
  if (request.method !== 'POST' ||
      !request.headers['content-type']?.startsWith('application/json') ||
      (request.headers['sec-fetch-site'] && request.headers['sec-fetch-site'] !== 'same-origin')) {
    return json(response, 403, { error: '请从本站网页发起搜索。' });
  }
  if (!secret) {
    return json(response, 503, { error: '服务还没有配置知乎 Access Secret。' });
  }

  let query;
  try {
    let input = request.body;
    if (input === undefined) {
      let body = '';
      request.setEncoding('utf8');
      for await (const chunk of request) {
        body += chunk;
        if (Buffer.byteLength(body) > 2048) {
          return json(response, 413, { error: '搜索请求太长。' });
        }
      }
      input = JSON.parse(body);
    }
    query = typeof input?.query === 'string' ? input.query.trim() : '';
  } catch {
    return json(response, 400, { error: '无法读取搜索请求。' });
  }
  if (!query || query.length > 120) {
    return json(response, 400, { error: '请填写 1 至 120 字的关键词。' });
  }

  const url = new URL(upstreamUrl);
  url.searchParams.set('Query', query);
  url.searchParams.set('Count', '5');
  try {
    const upstream = await fetchUpstream(url, {
      headers: {
        Authorization: 'Bearer ' + secret,
        'X-Request-Timestamp': String(Math.floor(Date.now() / 1000)),
        'Content-Type': 'application/json',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    if (upstream.status === 401 || upstream.status === 403) {
      return json(response, 502, { error: '知乎鉴权失败，请检查服务端的 Access Secret 和接口权限。' });
    }
    if (upstream.status === 429) {
      return json(response, 429, { error: '知乎搜索暂时受限，可稍后重试并检查用量。' });
    }
    const payload = await upstream.json();
    if (payload?.Code === 20001) {
      return json(response, 502, { error: '知乎鉴权失败，请检查服务端的 Access Secret 和接口权限。' });
    }
    if (payload?.Code === 30001) {
      return json(response, 429, { error: '知乎搜索暂时受限，可稍后重试并检查用量。' });
    }
    if (!upstream.ok || payload?.Code !== 0 || !Array.isArray(payload.Data?.Items)) {
      return json(response, 502, { error: '知乎搜索暂时不可用，请稍后重试。' });
    }

    const items = payload.Data.Items.flatMap((item) => {
      const link = resultUrl(item?.Url);
      if (!link || typeof item.Title !== 'string' || !item.Title.trim()) return [];
      return [{
        url: link,
        title: item.Title,
        author: typeof item.AuthorName === 'string' ? item.AuthorName : '',
        summary: typeof item.ContentText === 'string' ? item.ContentText : '',
        timestamp: Number.isInteger(item.EditTime) && item.EditTime > 0 ? item.EditTime : item.CreateTime,
      }];
    }).slice(0, 5);
    return json(response, 200, { items });
  } catch (error) {
    const timeout = error?.name === 'TimeoutError';
    return json(response, timeout ? 504 : 502, {
      error: timeout ? '知乎搜索超时，请重试。' : '暂时无法连接知乎搜索，请稍后重试。',
    });
  }
}

module.exports = { json, search };
