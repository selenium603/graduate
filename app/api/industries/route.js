import { getPublicIndustries } from "../../../game/catalog";

export const runtime = "nodejs";

export function GET() {
  return Response.json({ industries: getPublicIndustries() });
}
