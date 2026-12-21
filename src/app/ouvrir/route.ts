import { checkCode, content } from "@/lib/content";
import { grant } from "@/lib/session";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const input = await request.json().catch(() => null);
  const ok = await checkCode(input?.digits);
  if (!ok || process.env.NODE_ENV === "development")
    return Response.json({ ok }, { headers });
  const { gift, memories } = await content();
  await grant(gift, memories, request.url);
  return Response.json(
    { ok, unlocked: { gift, items: memories } },
    { headers },
  );
}
