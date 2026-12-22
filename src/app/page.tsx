import { gift, memories } from "@/lib/content";
import { scenes } from "@/lib/model";
import Experience from "@/components/Experience";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const start = scenes.find((s) => s === query.scene) ?? "voyage";
  const useDemo =
    process.env.NODE_ENV === "development" &&
    (query.demo !== undefined || memories.length === 0);
  const demo = Number(query.demo ?? 10);
  const items =
    useDemo && Number.isSafeInteger(demo) && demo >= 0 && demo <= 500
      ? (await import("@/lib/demo")).illustrations(demo)
      : memories;
  return <Experience gift={gift} items={items} start={start} />;
}
