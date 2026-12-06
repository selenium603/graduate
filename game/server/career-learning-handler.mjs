import { learningCareerKey } from "../brief-learning.mjs";
import { occupationName, vagueOccupation } from "../brief-name.mjs";
import { searchLearning } from "./career-learning.mjs";

export function createLearningHandler({ search = searchLearning, local = {}, now = Date.now } = {}) {
  const cached = new Map(), pending = new Map(), clients = new Map();
  let windowEnd = 0, dailyEnd = 0, count = 0, daily = 0;
  const respond = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  return async function handle(request) {
    const input = await request.json().catch(() => null);
    const name = occupationName(input?.occupation);
    if (!name || vagueOccupation(name)) return respond({ status: "invalid_input" }, 400);
    const key = learningCareerKey(name);
    if (Object.hasOwn(local, key)) return respond({ status: "ready", courses: local[key] });
    const t = now(), entry = cached.get(key);
    if (entry?.expires > t) return respond(entry.data);
    if (entry) cached.delete(key);
    if (!pending.has(key)) {
      if (t >= windowEnd) { clients.clear(); count = 0; windowEnd = t + 60000; }
      if (t >= dailyEnd) { daily = 0; dailyEnd = t + 86400000; }
      const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
      const client = clients.get(ip) || 0;
      if (count >= 8 || client >= 3 || daily >= 60) return respond({ status: "rate_limited" }, 429);
      count++; daily++; clients.set(ip, client + 1);
      pending.set(key, Promise.resolve().then(() => search(key)).catch(() => ({ status: "unavailable" })).then(data => {
        if (data.status === "ready" || data.status === "no_evidence") {
          if (cached.size >= 256) cached.delete(cached.keys().next().value);
          cached.set(key, { data, expires: now() + (data.status === "ready" ? 86400000 : 300000) });
        }
        return data;
      }).finally(() => pending.delete(key)));
    }
    const data = await pending.get(key);
    return respond(data, data.status === "unavailable" ? 503 : 200);
  };
}
