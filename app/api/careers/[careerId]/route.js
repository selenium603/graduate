import { getCareer, hasExperience } from "../../../../game/catalog";
import { isOpenIndustry } from "../../../../game/industries";

export const runtime = "nodejs";

const privateCacheHeaders = {
  "Cache-Control": "private, max-age=60, stale-while-revalidate=300",
};
const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(request, { params }) {
  const { careerId } = await params;
  const ids = request.nextUrl.searchParams.getAll("industryId");
  if (ids.length !== 1 || !ids[0]) {
    return Response.json({ error: "缺少唯一的行业 ID。" }, { status: 400, headers: noStoreHeaders });
  }
  const [industryId] = ids;
  const career = getCareer(industryId, careerId);
  if (!isOpenIndustry(industryId) || !hasExperience(career)) {
    return Response.json({ error: "当前海域没有可体验的对应职业。" }, { status: 404, headers: noStoreHeaders });
  }

  const returnPath = "/sea/" + industryId;
  return Response.json({
    careerId,
    industryId,
    name: career.name,
    summary: career.summary,
    threshold: career.threshold,
    sources: career.thresholdSources ?? [],
    returnPath,
    reportPath: returnPath + "/" + careerId + "/report",
  }, { headers: privateCacheHeaders });
}
