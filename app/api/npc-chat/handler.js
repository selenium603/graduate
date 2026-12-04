import { SEAS } from "../../../game/data";
import { hasExperience } from "../../../game/catalog";
import { answerCareerQuestion } from "../../../game/zhihu-career-chat.mjs";

export async function handleNpcChat(request, legacyCareerId) {
  const body = await request.json().catch(() => null);
  const { careerId = legacyCareerId, npcId, question = body?.text, previousQuestion } = body ?? {};
  const ask = typeof question === "string" ? question.trim() : "";
  if (!ask || ask.length > 400 || typeof npcId !== "string" || !npcId.trim() || npcId.length > 100 ||
      typeof careerId !== "string" || (legacyCareerId && careerId !== legacyCareerId)) {
    return Response.json({ status: "invalid" }, { status: 400 });
  }
  const career = SEAS.flatMap((sea) => sea.occupations).find((job) => job.id === careerId);
  if (!hasExperience(career)) return Response.json({ status: "invalid" }, { status: 404 });
  const result = await answerCareerQuestion({
    question: ask,
    careerName: career.name,
    careerId: career.id,
    previousQuestion: typeof previousQuestion === "string" ? previousQuestion.trim().slice(0, 400) : "",
  });
  return Response.json(result, {
    status: result.status === "rate_limited" ? 429 : result.status === "unavailable" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
