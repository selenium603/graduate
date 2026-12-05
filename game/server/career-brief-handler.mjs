import { occupationName, vagueOccupation } from "../brief-name.mjs";
import { generateBrief } from "./career-brief.mjs";

export function createBriefHandler({ generate = generateBrief, now = Date.now,
  model = () => process.env.OPENROUTER_MODEL,
  ttl = { ready: 6 * 60 * 60 * 1000, insufficient_evidence: 15 * 60 * 1000 },
} = {}) {
  const cache = new Map(), pending = new Map(), visitors = new Map();
  let windowEnd = 0, total = 0;
  const reply = (data, status = 200, headers = {}) => Response.json(data, {
    status, headers: { "Cache-Control": "no-store", ...headers },
  });
  return async function handle(request) {
    const input = await request.json().catch(() => null);
    const name = occupationName(input?.occupation);
    if (!name || vagueOccupation(name)) return reply({ status: "invalid_input" }, 400);
    const key = JSON.stringify([2, model(), name]);
    const time = now(), cached = cache.get(key);
    if (cached?.until > time) return reply(cached.data);
    if (cached) cache.delete(key);
    if (!pending.has(key)) {
      if (time >= windowEnd) { visitors.clear(); total = 0; windowEnd = time + 60000; }
      const visitor = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
      const count = visitors.get(visitor) || 0;
      if (total >= 24 || count >= 5) return reply({ status: "rate_limited" }, 429, {
        "Retry-After": String(Math.ceil((windowEnd - time) / 1000)),
      });
      total++; visitors.set(visitor, count + 1);
      pending.set(key, Promise.resolve().then(() => generate(name)).then(data => {
        if (Object.hasOwn(ttl, data.status)) {
          if (cache.size >= 128) cache.delete(cache.keys().next().value);
          cache.set(key, { data, until: now() + ttl[data.status] });
        }
        return data;
      }).finally(() => pending.delete(key)));
    }
    try { return reply(await pending.get(key)); }
    catch { return reply({ status: "upstream_unavailable" }, 503); }
  };
}
