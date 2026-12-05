import test from "node:test";
import assert from "node:assert/strict";
import { allOpenIslandsComplete, isVoyageHarbor, shouldPromptVoyageEnding, voyageCatalogKey } from "../game/voyage-ending.mjs";

const base = { pathname: "/sea/cs", openSeaIds: ["cs", "semi"], openIds: ["a", "b"], completedIds: ["a", "b", "retired"], reflection: "" };

test("every currently open role is required; duplicates and retired roles do not fill a gap", () => {
  assert.equal(allOpenIslandsComplete([], ["a"]), false);
  assert.equal(allOpenIslandsComplete(["a", "b"], ["a", "a", "retired"]), false);
  assert.equal(allOpenIslandsComplete(["a", "b"], base.completedIds), true);
});
test("a changed lineup needs new completions; reorder does not invalidate the reflection", () => {
  assert.equal(voyageCatalogKey(["b", "a", "a"]), voyageCatalogKey(["a", "b"]));
  assert.notEqual(voyageCatalogKey(["a", "c"]), voyageCatalogKey(["a", "b"]));
  assert.equal(shouldPromptVoyageEnding({ ...base, openIds: ["a", "b", "c"] }), false);
});
test("auto prompt is reserved for the harbor and appears only once per lineup", () => {
  assert.equal(shouldPromptVoyageEnding(base), true);
  assert.equal(isVoyageHarbor("/", base.openSeaIds), true);
  for (const pathname of ["/sea/air", "/sea/cs/a", "/sea/cs/a/report", "/sea/cs/a/extra"]) {
    assert.equal(shouldPromptVoyageEnding({ ...base, pathname }), false);
  }
  for (const reflection of ["seen", "interested", "none"]) {
    assert.equal(shouldPromptVoyageEnding({ ...base, reflection }), false);
  }
});
