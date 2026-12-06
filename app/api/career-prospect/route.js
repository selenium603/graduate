import {createBriefHandler} from "../../../game/server/career-brief-handler.mjs";
import {generateProspect} from "../../../game/server/career-prospect.mjs";

export const runtime="nodejs";
const handle=createBriefHandler({generate:generateProspect});
export async function POST(request){return handle(request);}
