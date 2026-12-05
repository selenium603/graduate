import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { bestWorkdayProgressKey, getBestWorkdayCount, normalizeWorkdayCount, workdayMementos, workdayProgressKey } from "../game/island-progress.mjs";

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



test("earned mementos use the greatest valid count across legacy and current storage", () => {
  const careerId = "ic-verify";
  const currentKey = workdayProgressKey(careerId);
  const bestKey = bestWorkdayProgressKey(careerId);
  const data = new Map([[currentKey, "2"], [bestKey, "bad"]]);
  const storage = { getItem: key => data.get(key) ?? null };
  assert.equal(getBestWorkdayCount(storage, careerId), 2);
  data.set(bestKey, "3");
  data.set(currentKey, "0");
  assert.equal(getBestWorkdayCount(storage, careerId), 3);
  assert.equal(getBestWorkdayCount({ getItem: () => { throw new Error("blocked"); } }, careerId), 0);
});

test("replay refuses unfinished tasks and preserves history, interests and other islands", () => {
  const scene = readFileSync(new URL("../public/llm-island-scene.html", import.meta.url), "utf8");
  const replayCode = scene.match(/  function resetWorkdayRound\(storage\) \{[\s\S]*?(?=  function applyTime\()/u)?.[0];
  assert.ok(replayCode);
  const careerId = "digital-ic";
  const progressKey = workdayProgressKey(careerId);
  const bestProgressKey = bestWorkdayProgressKey(careerId);
  const introKey = progressKey + "-intro";
  const otherKey = workdayProgressKey("llm-algo");
  const records = new Map([[progressKey, "3"], [introKey, "1"], [otherKey, "2"],
    ["zhihai-bay-islands", "digital-ic"], ["zhihai-bay-note", "我的兴趣"]]);
  const localStorage = {
    getItem: key => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
    removeItem: key => records.delete(key),
  };
  const completedSlots = new Set([0, 1]);
  let reloaded = 0, announced = 0;
  const error = { hidden: true };
  const context = {
    bestProgressKey, progressKey, completedSlots, localStorage,
    readWorkdayCount: (storage, key) => normalizeWorkdayCount(storage.getItem(key)),
    island: { npcs: ["one", "two", "three"] },
    announceIslandComplete: () => announced++,
    location: { reload: () => reloaded++ },
    document: { getElementById: () => error },
  };
  runInNewContext(replayCode + "\nconfirmReplay()", context);
  assert.equal(reloaded, 0);
  assert.equal(records.get(progressKey), "3");
  completedSlots.add(2);
  runInNewContext(replayCode + "\nconfirmReplay()", context);
  assert.equal(reloaded, 1);
  assert.equal(announced, 1);
  assert.equal(records.get(progressKey), "0");
  assert.equal(records.has(introKey), false);
  assert.equal(getBestWorkdayCount(localStorage, careerId), 3);
  assert.equal(records.get(otherKey), "2");
  assert.equal(records.get("zhihai-bay-islands"), "digital-ic");
  assert.equal(records.get("zhihai-bay-note"), "我的兴趣");

  localStorage.setItem = () => { throw new Error("blocked"); };
  runInNewContext(replayCode + "\nconfirmReplay()", context);
  assert.equal(reloaded, 1);
  assert.equal(error.hidden, false);
});
