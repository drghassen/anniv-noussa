import { canRead } from "@/lib/session";
import { open } from "node:fs/promises";
import { join } from "node:path";
import { realpath } from "node:fs/promises";
import { validFile, mediaDir } from "@/lib/content";

const mime: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  webp: "image/webp",
  wav: "audio/wav",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  mp4: "video/mp4",
};
export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const missing = () => new Response(null, { status: 404 });
  if (!validFile(file) || !(await canRead(file))) return missing();
  const path = join(mediaDir, file);
  if ((await realpath(path).catch(() => null)) !== path) return missing();
  const fd = await open(path, "r").catch(() => null);
  if (!fd) return missing();
  const { size } = await fd.stat();
  const range = req.headers.get("range");
  const m = range?.match(/^bytes=(\d*)-(\d*)$/);
  const start = m
    ? m[1]
      ? Number(m[1])
      : Math.max(0, size - Number(m[2]))
    : 0;
  const end = m?.[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
  if (end < start || (range && !m) || !size) {
    await fd.close();
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}` },
    });
  }
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Content-Type": mime[file.split(".").pop()!.toLowerCase()],
    "Accept-Ranges": "bytes",
    "Content-Length": String(end - start + 1),
  });
  if (m) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const stream = fd.createReadStream({ start, end, autoClose: true });
  const { Readable } = await import("node:stream");
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    headers,
    status: m ? 206 : 200,
  });
}
