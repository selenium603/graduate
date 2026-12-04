import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { normalizeWorkdayCount, workdayMementos, workdayProgressKey } from "../game/island-progress.mjs";

test("report reads the existing scene progress key for every active career", () => {
  const scene = readFileSync(new URL("../public/llm-island-scene.html", import.meta.url), "utf8");
  const config = readFileSync(new URL("../public/career-island-config.js", import.meta.url), "utf8");
  const keyCode = scene.match(/const progressKey = [\s\S]*?;/u)?.[0];
  assert.ok(keyCode);
  for (const careerParam of ["llm-algo", "ai-product-manager", "fullstack", "digital-ic", "ic-verify", "pie",
    "battery-cell-process", "bms-algorithm", "power-electronics"]) {
    const iframeKey = runInNewContext(config + "\nconst careerConfig = careerIslandConfigs[careerParam];\n" + keyCode + "\nprogressKey", { careerParam });
    assert.equal(workdayProgressKey(careerParam), iframeKey);
  }
});

test("zero, invalid and out-of-range progress do not award stamps", () => {
  for (const value of [undefined, null, "", "bad", -1, 4, "4", 1.5, "1.5", false, 0]) {
    assert.equal(normalizeWorkdayCount(value), 0);
    assert.deepEqual(workdayMementos([], value), []);
  }
});

test("partial and completed workdays preserve the existing rewards and fill missing ones", () => {
  const custom = { icon: "🔌", name: "完美时序图" };
  const quests = [{ memento: custom }];
  assert.deepEqual(workdayMementos(quests, "1"), [custom]);
  assert.deepEqual(workdayMementos(quests, 2).map(({name})=>name), ["完美时序图", "中午探索印记"]);
  assert.deepEqual(workdayMementos([], "3").map(({name})=>name), ["上午探索印记", "中午探索印记", "傍晚探索印记"]);
});
