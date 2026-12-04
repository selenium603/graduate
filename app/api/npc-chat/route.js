import { handleNpcChat } from "./handler";

export const runtime = "nodejs";

export async function POST(request) {
  return handleNpcChat(request);
}
