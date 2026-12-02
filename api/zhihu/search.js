'use strict';

const { search } = require('../../lib/zhihu-search.js');

module.exports = (request, response) => search(
  request,
  response,
  process.env.ZHIHU_ACCESS_SECRET?.trim(),
  fetch,
);
