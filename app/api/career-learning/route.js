import learning from "../../../game/data/career-brief-learning.json";
import { createLearningHandler } from "../../../game/server/career-learning-handler.mjs";

export const runtime = "nodejs";
const handle = createLearningHandler({ local: learning });
export async function POST(request) {
  return handle(request);
}
