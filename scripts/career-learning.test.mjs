import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { learningCareerKey } from "../game/brief-learning.mjs";
import { searchLearning, verifyLearning } from "../game/server/career-learning.mjs";
import { createLearningHandler } from "../game/server/career-learning-handler.mjs";

const local = JSON.parse(readFileSync(new URL("../game/data/career-brief-learning.json", import.meta.url), "utf8"));
const row = { url: "https://art.example.edu.cn/course/123.htm", school: "示例大学", major: "风景园林",
  courses: ["风景园林规划设计"], courseQuote: "专业核心课程：风景园林规划设计、场地设计与表达。",
  relevanceQuote: "毕业生可从事园林设计和景观更新工作。" };
const annotation = (url = row.url, content = row.courseQuote + " " + row.relevanceQuote, title = "示例大学风景园林专业培养方案") =>
  ({ type: "url_citation", url_citation: { url, content, title } });
const valid = [annotation()];

test("course aliases match confirmed resources, not adjacent occupations", () => {
  for (const [input, expected] of [[" 外贸销售 ","外贸"],["会计师","会计"],["旅拍摄影师","摄影师"],["视觉传达设计师","平面设计师"]]) {
    assert.equal(learningCareerKey(input), expected);
    assert.ok(local[expected].every(course => new URL(course.url).hostname.endsWith(".edu.cn")));
  }
  assert.equal(learningCareerKey("纸艺修复师"), "纸艺修复师");
  assert.equal(Object.hasOwn(local, "纸艺修复师"), false);
});

test("each dynamic course needs a real university citation, exact course text, major and occupational evidence", () => {
  const [verified] = verifyLearning("园林设计师", [row], valid);
  assert.deepEqual(verified, { major:row.major, school:row.school, url:row.url, topics:"可参考课程：风景园林规划设计。" });
  for (const patch of [
    { url: "https://art.example.edu.cn/fake.htm" }, { courses: ["编造的课程"] },
    { school:"捏造大学" },
    { major:"室内设计" },
  ]) assert.deepEqual(verifyLearning("园林设计师", [{ ...row, ...patch }], valid), []);
  assert.equal(verifyLearning("园林设计师", [{...row, courseQuote:"", relevanceQuote:""}], valid).length, 1,
    "server can independently verify terms in an actual course and occupation section");
  assert.deepEqual(verifyLearning("纸艺修复师", [row], valid), []);
  assert.deepEqual(verifyLearning("园林设计师", [row], [annotation(row.url, row.courseQuote + " [...] 美术机构招聘")] ), []);
  assert.deepEqual(verifyLearning("园林设计师", [row], [annotation(row.url, row.courseQuote + row.relevanceQuote, "示例大学专业介绍")]), []);
  for (const url of ["https://evil.example/course.edu.cn","https://fake.edu.cn.evil.example/fake","http://good.edu.cn/path","https://user@good.edu.cn/path"]) {
    assert.deepEqual(verifyLearning("园林设计师", [{...row,url}], [annotation(url)]), []);
  }
});

test("site search is bounded and bad model output is not a verified empty result", async () => {
  const options = { env: { OPENROUTER_API_KEY:"fixture" }, fetchImpl: async (url, opts) => {
    assert.equal(new URL(url).hostname,"openrouter.ai");
    const plugin = JSON.parse(opts.body).plugins[0];
    assert.deepEqual(plugin.include_domains, ["*.edu.cn"]);
    assert.equal(plugin.max_results, 4);
    assert.equal(opts.redirect, "error");
    return Response.json({choices:[{finish_reason:"stop",message:{content:JSON.stringify({items:[row]}),annotations:valid}}]});
  }};
  assert.equal((await searchLearning("园林设计师", options)).status, "ready");
  assert.equal((await searchLearning("园林设计师", {...options, env:{...options.env, CAREER_COURSE_WEB_SEARCH:"off"}})).status, "unavailable");
  assert.equal((await searchLearning("园林设计师", {...options,fetchImpl:async()=>new Response(null,{status:429})})).status, "unavailable");
  assert.equal((await searchLearning("园林设计师", {...options,fetchImpl:async()=>Response.json({choices:[{finish_reason:"stop",message:{content:" "}}]})})).status, "unavailable");
});

test("the independent route uses local first, coalesces misses, caches evidence and retries provider errors", async () => {
  let calls = 0;
  const handle = createLearningHandler({local,search:async name=>{
    calls++;
    if(name==="纸艺修复师") return {status:"no_evidence"};
    if(name==="雕塑修复师") return {status:"unavailable"};
    return { status:"ready",courses:[row] };
  }});
  const req = (occupation, ip = "one")=>new Request("http://localhost/api/career-learning",{
    method:"POST",headers:{"x-forwarded-for":ip},body:JSON.stringify({occupation}),
  });
  assert.equal((await handle(req("会计师"))).status, 200);
  assert.equal(calls, 0);
  const pair=await Promise.all([handle(req("园林设计师")),handle(req("园林设计师"))]);
  assert.equal(pair[0].status,200);
  assert.equal(pair[1].status,200);
  assert.equal((await handle(req("园林设计师"))).status,200);
  assert.equal(calls,1);
  assert.equal((await (await handle(req("纸艺修复师"))).json()).status, "no_evidence");
  assert.equal((await handle(req("雕塑修复师","two"))).status,503);
  assert.equal((await handle(req("雕塑修复师","two"))).status,503);
  assert.equal((await handle(req("设计"))).status,400);
  assert.equal(calls,4);
});
