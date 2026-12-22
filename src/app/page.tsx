import { content } from "@/lib/content";
import { scenes } from "@/lib/model";
import defaults from "../../gift.example.json";
import Experience from "@/components/Experience";

export const dynamic = "force-dynamic";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { gift, memories } = await content();
  if (process.env.NODE_ENV !== "development") {
    const { from, to, name, recipient, hint, retryHint } = gift;
    return (
      <Experience
        gift={{
          ...defaults,
          from,
          to,
          name,
          recipient: recipient.split(" ")[0],
          hint,
          retryHint,
        }}
        items={[]}
        start="voyage"
      />
    );
  }
  const query = await searchParams;
  const start = scenes.find((s) => s === query.scene) ?? "voyage";
  const useDemo = query.demo !== undefined || memories.length === 0;
  const demo = Number(query.demo ?? 10);
  const items =
    useDemo && Number.isSafeInteger(demo) && demo >= 0 && demo <= 500
      ? (await import("@/lib/demo")).illustrations(demo)
      : memories;
  return <Experience gift={gift} items={items} start={start} />;
}
