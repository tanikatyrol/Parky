import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const enc = (q: string) => encodeURIComponent(q);
const UA = {
  "user-agent": "PARKY/1.0 (+https://getparky.vercel.app)",
  accept: "application/json",
};

const QUERIES: { label: string; q: string }[] = [
  {
    label: "named r900",
    q: '[out:json][timeout:25];nwr["amenity"="parking"]["name"](around:900,3.1176,101.6774);out center tags 120;',
  },
  {
    label: "any r900",
    q: '[out:json][timeout:25];nwr["amenity"="parking"](around:900,3.1176,101.6774);out center tags 200;',
  },
  {
    label: "any r1800",
    q: '[out:json][timeout:30];nwr["amenity"="parking"](around:1800,3.1176,101.6774);out center tags 300;',
  },
];

type El = { type: string; id: number; tags?: Record<string, string> };

export async function GET() {
  const results = [];
  for (const item of QUERIES) {
    const started = Date.now();
    try {
      const response = await fetch(
        `https://overpass.kumi.systems/api/interpreter?data=${enc(item.q)}`,
        { headers: UA, signal: AbortSignal.timeout(16000) },
      );
      const text = await response.text();
      let elements: El[] = [];
      let remark: string | undefined;
      try {
        const payload = JSON.parse(text) as {
          elements?: El[];
          remark?: string;
        };
        elements = payload.elements ?? [];
        remark = payload.remark;
      } catch {
        remark = text.slice(0, 160);
      }
      const named = elements.filter((e) => e.tags?.name);
      results.push({
        label: item.label,
        status: response.status,
        ms: Date.now() - started,
        bytes: text.length,
        remark,
        total: elements.length,
        named: named.length,
        sample: named
          .slice(0, 12)
          .map(
            (e) =>
              `${e.tags?.name} [cap ${e.tags?.capacity ?? "-"} · ${e.tags?.parking ?? "-"}]`,
          ),
      });
    } catch (error) {
      results.push({
        label: item.label,
        ms: Date.now() - started,
        error: error instanceof Error ? error.message : "unknown",
      });
    }
  }
  return NextResponse.json(
    { results },
    { headers: { "cache-control": "no-store" } },
  );
}
