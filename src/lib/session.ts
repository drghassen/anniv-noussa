import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { Gift, Memory } from "./model";

// One local Node process. Only the configured, current files are made available.
// A hosting environment will need independent access control.
const store = globalThis as typeof globalThis & {
  giftSessions?: Map<string, { until: number; paths: Set<string> }>;
};
const sessions = (store.giftSessions ??= new Map());
const key = "souvenirs";
export async function grant(gift: Gift, memories: Memory[], url: string) {
  const paths = new Set(
    [
      gift.voice,
      gift.signature,
      gift.music,
      ...memories.flatMap((m) => [m.src, m.thumb ?? ""]),
    ].filter(Boolean),
  );
  if (!paths.size) return;
  for (const [id, s] of sessions)
    if (s.until <= Date.now()) sessions.delete(id);
  if (sessions.size >= 64) sessions.delete(sessions.keys().next().value!);
  const id = randomBytes(32).toString("hex");
  const maxAge = 7200;
  sessions.set(id, { until: Date.now() + maxAge * 1000, paths });
  const jar = await cookies();
  jar.set(key, id, {
    httpOnly: true,
    sameSite: "strict",
    secure: new URL(url).protocol === "https:",
    maxAge,
    path: "/souvenir",
  });
}
export async function canRead(file: string) {
  if (process.env.NODE_ENV === "development") return true;
  const id = (await cookies()).get(key)?.value;
  const session = id && sessions.get(id);
  return (
    !!session &&
    session.until > Date.now() &&
    session.paths.has("/souvenir/" + encodeURIComponent(file))
  );
}
