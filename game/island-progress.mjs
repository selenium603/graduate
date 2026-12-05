// The iframe stores a count, because the workday's three tasks unlock in order.
// Keep the existing storage keys so previously completed tasks still count.
const workdayStems = {
  "llm-algo": "llm",
  "ai-product-manager": "pm",
  fullstack: "creative",
};
const chipWorkday = new Set(["digital-ic", "ic-verify", "pie"]);
const shifts = [
  { icon: "🌅", name: "上午探索印记" },
  { icon: "☀️", name: "中午探索印记" },
  { icon: "🌇", name: "傍晚探索印记" },
];

export function workdayProgressKey(careerId) {
  const stem = workdayStems[careerId] ?? careerId;
  return stem + (chipWorkday.has(careerId) ? "-island-workday-v2" : "-island-workday-v1");
}

export function normalizeWorkdayCount(value) {
  if (typeof value === "string" && /^[0-3]$/u.test(value)) value = Number(value);
  return Number.isInteger(value) && value >= 0 && value <= shifts.length ? value : 0;
}

export function bestWorkdayProgressKey(careerId) {
  return workdayProgressKey(careerId) + "-best";
}

export function getBestWorkdayCount(storage, careerId) {
  try {
    return Math.max(
      normalizeWorkdayCount(storage.getItem(workdayProgressKey(careerId))),
      normalizeWorkdayCount(storage.getItem(bestWorkdayProgressKey(careerId))),
    );
  } catch {
    return 0;
  }
}

export function workdayMementos(quests, completedCount) {
  return shifts.slice(0, normalizeWorkdayCount(completedCount)).map((shift, i) => (
    quests?.[i]?.memento ?? shift
  ));
}
