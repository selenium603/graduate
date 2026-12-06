import { getPublicIndustries } from "../../../game/catalog";

export const runtime = "nodejs";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600",
};

export function GET() {
  return Response.json({ industries: getPublicIndustries() }, { headers: cacheHeaders });
}
