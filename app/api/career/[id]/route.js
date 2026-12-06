// TODO: 后续接入后端知乎数据服务，直接替换此处 fetch
import fs from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const careerCache = new Map();
const publicCacheHeaders = {
  "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600",
};
const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(_request, { params }) {
  const { id } = await params;
  if (!id || !/^[a-z0-9-]+$/i.test(id)) {
    return Response.json({ error: "Invalid career id" }, { status: 404, headers: noStoreHeaders });
  }
  if (careerCache.has(id)) {
    return Response.json(careerCache.get(id), { headers: publicCacheHeaders });
  }

  const filePath = path.join(process.cwd(), "game", "generated", `${id}.json`);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const data = JSON.parse(raw);
    careerCache.set(id, data);
    return Response.json(data, { headers: publicCacheHeaders });
  } catch (err) {
    if (err?.code === "ENOENT") {
      return Response.json({ error: "Career data not found" }, { status: 404, headers: noStoreHeaders });
    }
    return Response.json({ error: "Failed to load career data" }, { status: 500, headers: noStoreHeaders });
  }
}
