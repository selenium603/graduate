import test from "node:test";
import assert from "node:assert/strict";
import { generateBrief, sourcesFrom } from "../game/server/career-brief.mjs";
import { createBriefHandler } from "../game/server/career-brief-handler.mjs";
import { readBriefResponse } from "../game/brief-response.mjs";
import { occupationName } from "../game/brief-name.mjs";

const excerpts = [
  "我是一名独立画家，每天都会打磨漆板并逐层叠色。客户曾表示想就作品谈授权，但我们还没有签约。",
  "我在工作室做油画。我会对同一主体做多张色彩练习，再确定正式作品采用的配色。",
  "我过去在一家游戏公司做过角色设计，主要负责角色的轮廓、服饰和道具。目前我也进行独立绘画创作。",
];
const hits = excerpts.map((ContentText, i) => ({ ContentText, Title: "经历 " + i, AuthorName: ["甲一", "乙二", "丙三"][i],
  Url: "https://www.zhihu.com/question/123/answer/" + (100 + i) }));
const modelRows = excerpts.map((quote, i) => ({ id: "Z" + (i + 1), kind: "self", person: hits[i].AuthorName,
  section: "work", direction: "绘画", claim: quote, quote }));

function fixture({ rows = modelRows.slice(0, 2), items = hits, judge, fail = "" } = {}) {
  const calls = [];
  const run = () => generateBrief("画家", {
    env: { ZHIHU_ACCESS_SECRET: "fixture", ZHIHU_ACCESS_SECRET_BACKUP: "backup", OPENROUTER_API_KEY: "fixture" },
    fetchImpl: async (url, options) => {
      const host = new URL(url).hostname;
      calls.push({ host, auth: options.headers.Authorization, body: options.body && JSON.parse(options.body) });
      if (host === "developer.zhihu.com") {
        if (fail === "throttle") return Response.json({ Code: 30001 });
        if (fail === "primary_auth" && options.headers.Authorization === "Bearer fixture") return new Response(null, { status: 403 });
        return Response.json({ Code: 0, Data: { Items: items } });
      }
      const pass = calls.filter(x => x.host === host).length;
      const input = JSON.parse(JSON.parse(options.body).messages[1].content);
      const result = pass === 1 ? rows : Array.isArray(input)
        ? input.map(row => ({ claimId: row.claimId, verdict: judge?.(row) ?? "supported" })) : [];
      return Response.json({ choices: [{ finish_reason: "stop", message: {
        content: (pass === 2 && fail === "audit") || (pass === 1 && fail === "extract") ? "bad" : JSON.stringify({ items: result }),
      }}] });
    },
  });
  return { run, calls };
}
test("only verified independent work observations become a brief, with server-owned links", async () => {
  const result = await fixture().run();
  assert.equal(result.status, "ready");
  assert.equal(result.evidenceCount, 2);
  assert.deepEqual(result.work.map(w => w.sourceId), ["Z1","Z2"]);
  assert.deepEqual(result.sources.map(s => s.url), hits.slice(0, 2).map(s => s.Url));
});
test("false source, altered quote, fabricated attribution, and one author twice do not meet the work threshold", async () => {
  for (const patch of [{ id: "Z9" }, { quote: "不在材料里的虚构事实一定不能通过逐字匹配检查。" }, { person: "冒名者" }]) {
    assert.equal((await fixture({ rows: [modelRows[0], { ...modelRows[1], ...patch }] }).run()).status, "insufficient_evidence");
  }
  const sameAuthor = [{...hits[0]}, {...hits[1], AuthorName: " 甲一 "}];
  assert.equal((await fixture({ items: sameAuthor, rows: [modelRows[0], { ...modelRows[1], person: "甲一" }] }).run()).status, "insufficient_evidence");
});
test("audit keeps stated intent and past experience, not a fabricated deal or a publication timeline", async () => {
  const rows = [modelRows[0], modelRows[1],
    { ...modelRows[0], section: "outlook", claim: "客户曾表示想谈授权。" },
    { ...modelRows[0], section: "outlook", claim: "客户已完成授权交易。" },
    { ...modelRows[2], section: "outlook", claim: "曾在游戏公司做过角色设计。" },
    { ...modelRows[2], section: "outlook", claim: "辞职后出版了画集。" }];
  const result = await fixture({ rows, judge: ({claim}) => /已完成|辞职/.test(claim) ? "unsupported" : "supported" }).run();
  assert.deepEqual(result.outlook.map(r => r.text), ["客户曾表示想谈授权。","曾在游戏公司做过角色设计。"]);
});
test("empty, failed models, and throttling stay distinct; throttling never switches credentials", async () => {
  const limited = fixture({ fail: "throttle" });
  await assert.rejects(limited.run, { stage: "search_throttled" });
  assert.equal(limited.calls.length, 1);
  await assert.rejects(fixture({ fail: "extract" }).run, { stage: "model_extract" });
  const only = await fixture({ fail: "audit" }).run();
  assert.equal(only.status, "sources_only");
  assert.equal(only.work, undefined);
  assert.equal(only.sources.length, 2);
  assert.equal((await fixture({ items: [] }).run()).status, "insufficient_evidence");
  assert.equal((await fixture({ fail: "primary_auth" }).run()).status, "ready");
});
test("canonical and near-duplicate reprints, promotions, and off-site links do not pad the source count", async () => {
  const original = { ...hits[1], ContentText: hits[1].ContentText.repeat(3) };
  const mirror = { ...original, Url: "https://zhuanlan.zhihu.com/p/777", ContentText: original.ContentText + "个人说明。" };
  const alias = { ...hits[1], Url: "https://www.zhihu.com/tardis/bd/ans/101", ContentText: "编辑后的不同摘要不会把同一篇回答变成独立来源。" };
  const offsite = { ...hits[2], Url: "https://other.example" };
  assert.equal(sourcesFrom([original, mirror, alias, offsite]).length, 1);
  const promotional = { ...hits[1], Title: "画家培训广告" };
  assert.equal((await fixture({ items: [hits[0], promotional] }).run()).status, "insufficient_evidence");
});
const req = (occupation, ip = "local") => new Request("http://localhost/api/career-brief", {
  method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
  body: JSON.stringify({ occupation }),
});
test("route merges requests, caches results, rate limits new work, and never caches outages", async () => {
  let requests = 0, time = 1000;
  const handle = createBriefHandler({ now: () => time, generate: async occupation => {
    requests++;
    if (occupation === "旅拍摄影师") throw Error("temporary error");
    return { occupation, status: "ready" };
  }});
  assert.equal((await handle(req("明天天气怎么样"))).status, 400);
  assert.equal((await handle(req("设计"))).status, 400);
  await Promise.all([handle(req(" 画家 ")), handle(req("画家"))]);
  assert.equal((await handle(req("画家"))).status, 200);
  assert.equal(requests, 1);
  for (let i = 0; i < 2; i++) assert.equal((await handle(req("旅拍摄影师"))).status, 503);
  for (const name of ["摄影师", "服装设计师"]) assert.equal((await handle(req(name))).status, 200);
  const limited = await handle(req("导演"));
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "60");
  time += 60000;
  assert.equal((await handle(req("导演"))).status, 200);
  assert.equal(occupationName(" 画家 "), "画家");
});

test("reviewed painter samples still require live exact text and independent approval", async () => {
  const items = [
    { Title: "对话知名插画师天然", Url: "https://zhuanlan.zhihu.com/p/532409172",
      ContentText: "这些画作，全都出自知名插画师天然的每日速写项目“有一年”——每天一幅高质量画作，坚持365天，画满四大本速写本。" },
    { Title: "漆画艺术家唐群伟专访", Url: "https://zhuanlan.zhihu.com/p/647997128",
      ContentText: "他用红紧漆做底，辅以细密的蛋壳贴出彩蝶飞舞或十里春芳，画面里全是欣欣向荣的自然生机。" },
  ];
  assert.equal((await fixture({ rows: [], items }).run()).status, "ready");
  assert.equal((await fixture({ rows: [], items, judge: () => "unsupported" }).run()).status, "insufficient_evidence");
  assert.equal((await fixture({ rows: [], items: [items[0], { ...items[1], ContentText: "这次检索只找到一段与实际创作无关的展览资料。" }] }).run()).status, "insufficient_evidence");
});

test("a third targeted search runs only when two batches lack independent cases", async () => {
  const baseline = fixture({ rows: [modelRows[0], modelRows[1], { ...modelRows[2], section: "outlook" }] });
  await baseline.run();
  assert.equal(baseline.calls.filter(x => x.host === "developer.zhihu.com").length, 2);

  const searches = [], models = [];
  const response = await generateBrief("歌手", {
    env: { ZHIHU_ACCESS_SECRET: "fixture", OPENROUTER_API_KEY: "fixture" },
    fetchImpl: async (url, options) => {
      const u = new URL(url);
      if (u.hostname === "developer.zhihu.com") {
        searches.push(u.searchParams);
        return Response.json({ Code: 0, Data: { Items: searches.length < 3 ? hits.slice(0, 1) : searches.length === 3 ? hits.slice(1, 2) : [] } });
      }
      const data = JSON.parse(JSON.parse(options.body).messages[1].content);
      models.push(data);
      const items = models.length === 1
        ? [modelRows[0], { ...modelRows[1], quote: "  " + modelRows[1].quote + "  " }]
        : data.map(({ claimId }) => ({ claimId, verdict: "supported" }));
      return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ items }) } }] });
    },
  });
  assert.equal(searches.length, 4);
  assert.equal(new Set(searches.map(x => x.get("Query"))).size, 4);
  assert.match(searches[3].get("Query"), /转岗 晋升/);
  assert.ok(searches.every(x => x.get("Count") === "10"));
  assert.equal(response.status, "ready");
  assert.equal(response.evidenceCount, 2);
  assert.deepEqual(models[0].sources.map(s => s.id), ["Z1", "Z2"]);
});

test("outlook supplement is separately sourced and never replaces verified work", async () => {
  const pathQuote = "我做了四年外贸业务员，去年升为外贸主管，开始带新来的业务员。";
  const pathHit = { Title: "我的外贸工作经历", AuthorName: "王外贸", ContentText: pathQuote,
    Url: "https://www.zhihu.com/question/123/answer/441" };
  for (const scenario of ["verified", "unsupported", "forged", "wrong_section", "throttled", "no_time"]) {
    let extra = 0, extraAudit = 0;
    const early = [];
    const report = await generateBrief("外贸", {
      env: { ZHIHU_ACCESS_SECRET: "fixture", OPENROUTER_API_KEY: "fixture" },
      timeoutMs: scenario === "no_time" ? 6000 : 28000,
      onWorkReady(work) { assert.equal(extra, 0); early.push(work); },
      fetchImpl: async (url, options) => {
        const u = new URL(url);
        if (u.hostname === "developer.zhihu.com") {
          const targeted = u.searchParams.get("Query").includes("转岗 晋升");
          if (targeted) {
            extra++;
            assert.equal(u.searchParams.get("Query").startsWith("外贸业务员 "), true);
            if (scenario === "throttled") return Response.json({ Code: 30001 });
          }
          return Response.json({ Code: 0, Data: { Items: targeted ? [pathHit] : hits } });
        }
        const input = JSON.parse(JSON.parse(options.body).messages[1].content);
        const items = Array.isArray(input) ? input.map(({ claimId }) => {
          if (claimId.startsWith("P")) extraAudit++;
          return { claimId, verdict: claimId.startsWith("P") && scenario === "unsupported" ? "unsupported" : "supported" };
        }) : input.sources[0].id === "P1" ? [{
          id: "P1", section: scenario === "wrong_section" ? "work" : "outlook", kind: "self",
          claim: "从外贸业务员升为外贸主管。", direction: "外贸团队管理", person: pathHit.AuthorName,
          quote: scenario === "forged" ? pathQuote + "没有出现的额外引文。" : pathQuote,
        }] : modelRows.slice(0, 2);
        return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ items }) } }] });
      },
    });
    assert.equal(extra, scenario === "no_time" ? 0 : 1, scenario);
    assert.equal(early.length, extra, scenario);
    if (early.length) assert.deepEqual(early[0].work, report.work, scenario);
    assert.equal(extraAudit, ["verified", "unsupported"].includes(scenario) ? 1 : 0, scenario);
    assert.equal(report.status, "ready", scenario);
    assert.equal(report.evidenceCount, 2, scenario);
    assert.deepEqual(report.work.map(row => row.sourceId), ["Z1", "Z2"], scenario);
    assert.equal(report.outlook.length, scenario === "verified" ? 1 : 0, scenario);
    assert.equal(report.sources.some(source => source.url === pathHit.Url), scenario === "verified", scenario);
  }
});


test("verified work reaches streaming readers before the path follow-up; cached and JSON callers get the identical final report", async () => {
  let start, complete, send, runs = 0;
  const started = new Promise(resolve => { start = resolve; });
  const gate = new Promise(resolve => { complete = resolve; });
  const work = { status: "ready", work: [{ text: "工作案例" }], outlook: [] };
  const final = { ...work, outlook: [{ text: "发展路径" }] };
  const handle = createBriefHandler({ generate: async (_name, { onWorkReady }) => {
    runs++; send = onWorkReady; start(); await gate; return final;
  } });
  const streamReq = () => {
    const request = req("光学工程师"); request.headers.set("Accept", "application/x-ndjson"); return request;
  };
  const response = await handle(streamReq());
  await started;
  let first;
  const seen = new Promise(resolve => { first = resolve; });
  const streamed = readBriefResponse(response, first);
  send(work);
  assert.deepEqual(await seen, work);
  let later;
  const laterWork = new Promise(resolve => { later = resolve; });
  const late = readBriefResponse(await handle(streamReq()), later);
  assert.deepEqual(await laterWork, work);
  const plain = handle(req("光学工程师"));
  complete();
  assert.deepEqual(await streamed, final);
  assert.deepEqual(await late, final);
  assert.deepEqual(await (await plain).json(), final);
  assert.deepEqual(await (await handle(streamReq())).json(), final);
  assert.equal(runs, 1);
});

test("stream decoder accepts split UTF-8, and preserves verified work when the stream ends before enrichment", async () => {
  const data = { status: "ready", work: [{ text: "核验" }], outlook: [] };
  const bytes = new TextEncoder().encode(JSON.stringify({ phase: "work", data }) + "\n");
  const response = new Response(new ReadableStream({ start(c) {
    for (const value of bytes) c.enqueue(Uint8Array.of(value));
    c.close();
  } }), { headers: { "Content-Type": "application/x-ndjson" } });
  const emitted = [];
  assert.deepEqual(await readBriefResponse(response, item => emitted.push(item)), data);
  assert.deepEqual(emitted, [data]);
});

test("a canceled viewer does not interrupt a coalesced subscriber or create an extra Zhihu request", async () => {
  let finish, publish;
  const gate = new Promise(resolve => { finish = resolve; });
  const handle = createBriefHandler({ generate: async (_name, { onWorkReady }) => { publish = onWorkReady; return gate; } });
  const request = req("外贸"); request.headers.set("Accept", "application/x-ndjson");
  const response = await handle(request);
  await response.body.cancel();
  const other = handle(req("外贸"));
  const result = { status: "ready", work: [], outlook: [] };
  publish(result); finish(result);
  assert.deepEqual(await (await other).json(), result);
});
