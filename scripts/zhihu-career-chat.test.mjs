import assert from "node:assert/strict";
import test from "node:test";
import { answerCareerQuestion, documentName } from "../game/zhihu-career-chat.mjs";

const good = "数字电路组会用仿真波形检查按键长按是否重复计数。";
const polished = "可以看看仿真波形，检查按键长按时有没有被多算一次。";
const foreign = "另一本资料里包含一段不得用于职业对话的文字。";
const base = { KnowledgeBaseID: "123", IsDefault: true };
const file = { Title: documentName, RecallContentID: "target", ContentType: "file" };
const chunk = { KnowledgeBaseID: "123", RecallContentID: "target", Content: [good] };
const wrongFile = { ...chunk, RecallContentID: "other", Content: [foreign] };
const itemResult = (items) => Response.json({ Code: 0, Data: { Items: items, HasMore: false } });
function fixture({ hits = [chunk], quotes = [good], files = [file], fail = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    const path = new URL(url).pathname;
    const body = options.body && JSON.parse(options.body);
    calls.push({ path, body });
    if (path === "/api/v1/knowledge/bases") return itemResult([base]);
    if (path.endsWith("/items")) return itemResult(files);
    if (path.endsWith("/search")) return fail ? new Response(null, { status: 429 }) : itemResult(hits);
    if (path === "/v1/chat/completions") return Response.json({
      choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ answer: polished, quotes }) } }],
    });
    throw new Error("Unexpected API path");
  };
  return { calls, fetchImpl };
}
const sample = { careerName: "数字 IC 设计工程师", question: "怎样检查长按？" };

test("only the selected file reaches Zhihu Direct Answer; the supported paraphrase is shown", async () => {
  const { calls, fetchImpl } = fixture({ hits: [wrongFile, { ...chunk, KnowledgeBaseID: "456", Content: [foreign] }, chunk] });
  assert.deepEqual(await answerCareerQuestion(sample, { secret: "test-1", fetchImpl }),
    { status: "answered", answer: polished, cite: documentName });
  assert.deepEqual(calls[2].body.KnowledgeBaseIDs, ["123"]);
  assert.equal("RecallScopes" in calls[2].body, false);
  assert.ok(calls[3].body.messages[0].content.includes(good));
  assert.ok(!calls[3].body.messages[0].content.includes(foreign));
});

test("missing or wrong-file evidence never reaches Direct Answer", async () => {
  const { calls, fetchImpl } = fixture({ hits: [wrongFile] });
  assert.deepEqual(await answerCareerQuestion(sample, { secret: "test-2", fetchImpl }), { status: "no_evidence" });
  assert.equal(calls.some(({ path }) => path === "/v1/chat/completions"), false);
});

test("a model refusal, fabricated quote, or mixed valid and invalid quotes cannot be shown", async () => {
  for (const [index, quotes] of [[], [foreign], [good, foreign]].entries()) {
    const { fetchImpl } = fixture({ quotes });
    assert.deepEqual(await answerCareerQuestion(sample, { secret: "test-3-" + index, fetchImpl }), { status: "no_evidence" });
  }
});

test("ambiguous file identity, upstream error, and missing credentials fail closed", async () => {
  const { fetchImpl, calls } = fixture({ files: [file, { ...file, RecallContentID: "other" }] });
  assert.deepEqual(await answerCareerQuestion(sample, { secret: "test-4", fetchImpl }), { status: "unavailable" });
  assert.equal(calls.length, 2);
  assert.deepEqual(await answerCareerQuestion(sample, { secret: "test-5", fetchImpl: fixture({ fail: true }).fetchImpl }), { status: "rate_limited" });
  assert.deepEqual(await answerCareerQuestion(sample, { secret: "", fetchImpl }), { status: "unavailable" });
});

test("a search miss can send checked-in, same-role excerpts to Direct Answer", async () => {
  const { calls, fetchImpl } = fixture({ hits: [] });
  const input = { ...sample, careerId: "digital-ic" };
  const result = await answerCareerQuestion(input, {
    secret: "test-corpus-fallback",
    fetchImpl,
    readSamples: async (request) => {
      assert.equal(request.careerId, input.careerId);
      assert.equal(request.question, input.question);
      return [good];
    },
  });
  assert.deepEqual(result, { status: "answered", answer: polished, cite: documentName });
  assert.equal(calls.filter(({ path }) => path.endsWith("/search")).length, 1);
  assert.ok(calls.at(-1).body.messages[0].content.includes(good));
});

test("a local candidate is never displayed without Direct Answer returning a verified quote", async () => {
  const { fetchImpl } = fixture({ hits: [], quotes: [foreign] });
  assert.deepEqual(await answerCareerQuestion(sample, {
    secret: "test-fallback-reject",
    fetchImpl,
    readSamples: async () => [good],
  }), { status: "no_evidence" });
});

test("the project copy has same-role working-day evidence for the creative island", async () => {
  const { readCareerSamples } = await import("../game/zhihu-career-samples.mjs");
  const evidence = await readCareerSamples({ careerId: "fullstack", question: "你平时做什么？" });
  assert.ok(evidence.some((text) => text.includes("梳理信息架构")));
  assert.ok(evidence.every((text) => !/BMS|采集搜索词|项目标注理由/u.test(text)));
});

test("BMS daily questions prioritize BMS algorithm duties over nearby battery roles", async () => {
  const { readCareerSamples } = await import("../game/zhihu-career-samples.mjs");
  const evidence = await readCareerSamples({
    careerId: "bms-algorithm", careerName: "BMS算法工程师", question: "你平时做什么？",
  });
  assert.ok(evidence.length > 0);
  assert.match(evidence[0], /BMS\s*算法工程师|状态估计|电池建模/u);
  assert.doesNotMatch(evidence[0], /材料制备工程师|电芯制造端/u);
});

test("plain weather questions are refused without calling upstream services", async () => {
  let called = false;
  const result = await answerCareerQuestion({
    careerId: "bms-algorithm", careerName: "BMS算法工程师", question: "今天天气怎么样？",
  }, { secret: "test-weather", fetchImpl: async () => { called = true; throw new Error("unexpected call"); } });
  assert.deepEqual(result, { status: "no_evidence" });
  assert.equal(called, false);
});

test("a Direct Answer throttle is not a no-evidence result", async () => {
  const { fetchImpl } = fixture();
  const rateLimitedRespond = (url, options) =>
    new URL(url).pathname === "/v1/chat/completions"
      ? new Response(JSON.stringify({ error: { code: "rate_limit_exceeded" } }), { status: 429 })
      : fetchImpl(url, options);
  assert.deepEqual(await answerCareerQuestion(sample, {
    secret: "test-direct-throttle", fetchImpl: rateLimitedRespond,
  }), { status: "rate_limited" });
});

test("power-electronics guide questions retrieve instruments and fieldwork, not utility jobs", async () => {
  const { readCareerSamples } = await import("../game/zhihu-career-samples.mjs");
  const role = { careerId: "power-electronics", careerName: "电力电子工程师" };
  const skill = await readCareerSamples({ ...role, question: "电力电子工程师入门要会看哪些图、会用哪些测试仪器？" });
  assert.ok(skill.slice(0, 3).some((x) => x.includes("示波器")));
  assert.ok(skill.slice(0, 3).some((x) => x.includes("电子原理图")));
  const daily = await readCareerSamples({ ...role, question: "电力电子工程师做储能设备和逆变器时，日常有哪些调试和现场工作？" });
  assert.match(daily[0], /调试储能柜子、逆变器/u);
});


test("a healthy primary, no evidence, and a throttle each leave the backup untouched", async () => {
  for (const [index, [mock, status]] of [
    [fixture(), "answered"],
    [fixture({ hits: [] }), "no_evidence"],
    [fixture({ fail: true }), "rate_limited"],
  ].entries()) {
    const secret = "test-primary-route-" + index;
    const used = [];
    const result = await answerCareerQuestion(sample, {
      secret,
      backupSecret: "test-unused-backup",
      readSamples: async () => [],
      fetchImpl: (url, options) => {
        used.push(options.headers.Authorization);
        return mock.fetchImpl(url, options);
      },
    });
    assert.equal(result.status, status);
    assert.deepEqual([...new Set(used)], ["Bearer " + secret]);
  }
});

test("an unavailable primary starts fresh discovery and retrieval with the backup's own IDs", async () => {
  const primary = "test-primary-failover";
  const backup = "test-backup-failover";
  const backupBase = { ...base, KnowledgeBaseID: "987" };
  const backupFile = { ...file, RecallContentID: "backup-doc" };
  const backupChunk = { ...chunk, KnowledgeBaseID: "987", RecallContentID: "backup-doc" };
  const seen = [];
  const fetchImpl = async (url, options) => {
    const path = new URL(url).pathname;
    const isPrimary = options.headers.Authorization === "Bearer " + primary;
    seen.push([isPrimary ? "primary" : "backup", path]);
    if (path.endsWith("/bases")) return itemResult([isPrimary ? base : backupBase]);
    if (path.endsWith("/items")) return itemResult([isPrimary ? file : backupFile]);
    if (path.endsWith("/search")) {
      if (isPrimary) throw new Error("simulated connection failure");
      assert.deepEqual(JSON.parse(options.body).KnowledgeBaseIDs, ["987"]);
      return itemResult([chunk, backupChunk]);
    }
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ answer: polished, quotes: [good] }) } }] });
  };
  assert.equal((await answerCareerQuestion(sample, { secret: primary, backupSecret: backup, fetchImpl })).status, "answered");
  assert.deepEqual(seen, [
    ["primary", "/api/v1/knowledge/bases"], ["primary", "/api/v1/knowledge/bases/123/items"], ["primary", "/api/v1/knowledge/search"],
    ["backup", "/api/v1/knowledge/bases"], ["backup", "/api/v1/knowledge/bases/987/items"], ["backup", "/api/v1/knowledge/search"],
    ["backup", "/v1/chat/completions"],
  ]);
  seen.length = 0;
  await answerCareerQuestion(sample, { secret: primary, backupSecret: backup, fetchImpl });
  assert.deepEqual(seen, [["primary", "/api/v1/knowledge/search"], ["backup", "/api/v1/knowledge/search"], ["backup", "/v1/chat/completions"]]);
});

test("a rejected credential can fall back; missing or duplicated credentials do not add calls", async () => {
  const mock = fixture();
  const keys = [];
  const fetchImpl = async (url, options) => {
    const key = options.headers.Authorization;
    keys.push(key);
    if (key === "Bearer test-auth-rejected") return new Response(null, { status: 401 });
    return mock.fetchImpl(url, options);
  };
  assert.equal((await answerCareerQuestion(sample, {
    secret: "test-auth-rejected", backupSecret: " test-working-backup ", fetchImpl,
  })).status, "answered");
  assert.deepEqual([...new Set(keys)], ["Bearer test-auth-rejected", "Bearer test-working-backup"]);
  keys.length = 0;
  assert.equal((await answerCareerQuestion(sample, {
    secret: "test-auth-rejected", backupSecret: "test-auth-rejected", fetchImpl,
  })).status, "unavailable");
  assert.deepEqual(keys, ["Bearer test-auth-rejected"]);
  keys.length = 0;
  assert.equal((await answerCareerQuestion(sample, {
    secret: " ", backupSecret: "test-working-backup", fetchImpl,
  })).status, "answered");
  assert.deepEqual([...new Set(keys)], ["Bearer test-working-backup"]);
});

test("the production entry point reads the backup environment variable", async () => {
  const oldMain = process.env.ZHIHU_ACCESS_SECRET;
  const oldBackup = process.env.ZHIHU_ACCESS_SECRET_BACKUP;
  try {
    delete process.env.ZHIHU_ACCESS_SECRET;
    process.env.ZHIHU_ACCESS_SECRET_BACKUP = "test-env-backup-only";
    const { fetchImpl } = fixture();
    const result = await answerCareerQuestion(sample, {
      fetchImpl: (url, options) => {
        assert.equal(options.headers.Authorization, "Bearer test-env-backup-only");
        return fetchImpl(url, options);
      },
    });
    assert.equal(result.status, "answered");
  } finally {
    if (oldMain === undefined) delete process.env.ZHIHU_ACCESS_SECRET;
    else process.env.ZHIHU_ACCESS_SECRET = oldMain;
    if (oldBackup === undefined) delete process.env.ZHIHU_ACCESS_SECRET_BACKUP;
    else process.env.ZHIHU_ACCESS_SECRET_BACKUP = oldBackup;
  }
});
