import { handleNpcChat } from "../../../npc-chat/handler";

export const runtime = "nodejs";

export async function POST(request, { params }) {
  const { careerId } = await params;
  return handleNpcChat(request, careerId);
}
