import test from "node:test";
import assert from "node:assert/strict";
import {generateProspect} from "../game/server/career-prospect.mjs";

const quote="测试调查记录了当地护士在病区使用电子记录系统的工作变化。";
function run(host, passage=0) {
  return generateProspect("护士",{env:{ZHIHU_ACCESS_SECRET:"test",OPENROUTER_API_KEY:"test"},fetchImpl:async url=>{
    if(new URL(url).hostname==="developer.zhihu.com")
      return Response.json({Code:0,Data:{Items:[{Title:"测试报告",Url:"https://"+host+"/report",ContentText:quote}]}});
    const content={items:[{passage,scope:"当地病区",change:"采用电子记录。",implication:"可能需要熟悉记录系统。",limit:"仅涉及样本病区。"}]};
    return Response.json({choices:[{finish_reason:"stop",message:{content:JSON.stringify(content)}}]});
  }});
}
test("approved community and web observations can be displayed",async()=>{
  assert.equal((await run("www.zhihu.com")).items[0].kind,"知乎回答与文章");
  const item=(await run("example.com")).items[0];
  assert.equal(item.kind,"全网资料");
  assert.equal(item.quote,quote);
  assert.equal((await run("example.gov.cn",999)).status,"sources_only");
  assert.equal((await run("m.book118.com")).status,"insufficient_evidence");
});
