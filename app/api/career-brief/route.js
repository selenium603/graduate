import { createBriefHandler } from "../../../game/server/career-brief-handler.mjs";

export const runtime = "nodejs";

const handle = createBriefHandler();

export async function POST(request) {
  return handle(request);
}
