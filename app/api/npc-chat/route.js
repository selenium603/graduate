export const runtime = "nodejs";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ fallback: true }, { status: 400 });
  }

  const { careerId, npcId, question } = body || {};
  const backendUrl = process.env.ZHIHU_BACKEND_URL?.trim();
  if (!backendUrl) {
    return Response.json({ fallback: true });
  }

  try {
    const target = `${backendUrl.replace(/\/+$/, "")}/npc-chat`;
    const response = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ careerId, npcId, question }),
    });
    if (!response.ok) {
      return Response.json({ fallback: true });
    }
    const data = await response.json();
    return Response.json(data);
  } catch {
    return Response.json({ fallback: true });
  }
}
