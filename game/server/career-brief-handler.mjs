import { occupationName, vagueOccupation } from "../brief-name.mjs";
import { generateBrief } from "./career-brief.mjs";

export function createBriefHandler({ generate = generateBrief, now = Date.now,
  model = () => process.env.OPENROUTER_MODEL,
  ttl = { ready: 6 * 60 * 60 * 1000, insufficient_evidence: 3 * 60 * 1000 },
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
    const key = JSON.stringify([5, model(), name]);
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
      const job = { partial: null, listeners: new Set(), result: null };
      pending.set(key, job);
      job.result = Promise.resolve().then(() => generate(name, { onWorkReady(data) {
        job.partial = data;
        for (const send of job.listeners) send(data);
      } })).then(data => {
        if (Object.hasOwn(ttl, data.status)) {
          if (cache.size >= 128) cache.delete(cache.keys().next().value);
          cache.set(key, { data, until: now() + ttl[data.status] });
        }
        return data;
      }).catch(() => ({ status: "upstream_unavailable" })).finally(() => pending.delete(key));
    }
    const job = pending.get(key);
    if (request.headers.get("Accept") === "application/x-ndjson") return progressResponse(job);
    const result = await job.result;
    return reply(result, result.status === "upstream_unavailable" ? 503 : 200);
  };
}

function progressResponse(job) {
  let cleanup = () => {};
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    start(controller) {
      let open = true;
      const write = (phase, data) => controller.enqueue(encoder.encode(JSON.stringify({ phase, data }) + "\n"));
      const partial = data => { if (open) write("work", data); };
      cleanup = () => { open = false; job.listeners.delete(partial); };
      job.listeners.add(partial);
      if (job.partial) partial(job.partial);
      void job.result.then(data => {
        if (!open) return;
        write("done", data);
        cleanup();
        controller.close();
      });
    },
    cancel() { cleanup(); },
  }), { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
