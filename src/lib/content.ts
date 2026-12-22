import "server-only";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import defaults from "../../gift.example.json";
import type { Gift, Memory } from "./model";

const folder = join(process.cwd(), "private");
export const mediaDir = join(folder, "media");
const mediaName = /^[^/\\:\x00-\x1F]+\.(jpe?g|png|webp|avif|mp3|wav|m4a|ogg|mp4)$/i;
export function validFile(name: string) {
  return (
    typeof name === "string" && !name.startsWith(".") && mediaName.test(name)
  );
}
async function media(name: string) {
  if (!validFile(name)) return "";
  const file = await stat(join(mediaDir, name)).catch(() => null);
  return file?.isFile() ? "/souvenir/" + encodeURIComponent(name) : "";
}
async function data<T>(path: string, fallback: T): Promise<T> {
  const raw = await readFile(join(folder, path), "utf8").catch(() => null);
  return raw === null ? fallback : JSON.parse(raw.replace(/^\uFEFF/, ""));
}
export async function checkCode(digits: unknown) {
  const secret = await readFile(join(folder, "code.txt"), "utf8").catch(
    () => "",
  );
  return (
    typeof digits === "string" &&
    /^\d{4}$/.test(digits) &&
    digits === secret.trim()
  );
}
export async function content() {
  const gift: Gift = {
    ...defaults,
    ...(await data<Partial<Gift>>("gift.json", {})),
  };
  for (const field of ["voice", "music", "signature"] as const)
    gift[field] = await media(gift[field]);
  const items = await data<Memory[]>("album.json", []);
  const ids = new Set<string>();
  const memories: Memory[] = [];
  for (const item of items) {
    if (!item.id || ids.has(item.id) || !item.alt?.trim()) continue;
    const src = await media(item.src);
    if (!src) continue;
    ids.add(item.id);
    memories.push({
      ...item,
      src,
      thumb: item.thumb ? await media(item.thumb) : undefined,
    });
  }
  return { gift, memories: memories.sort((a, b) => a.order - b.order) };
}
