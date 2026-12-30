import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TINY =
  '[out:json][timeout:25];nwr["amenity"="parking"]["name"](around:900,3.1176,101.6774);out center tags 120;';
const enc = (q: string) => encodeURIComponent(q);
const UA = {
  "user-agent": "PARKY/1.0 (+https://getparky.vercel.app)",
  accept: "application/json",
};
const PLAIN = { accept: "application/json" };

const TARGETS: {
  label: string;
  url: string;
  headers: Record<string, string>;
}[] = [
  {
    label: "kumi tiny (UA)",
    url: `https://overpass.kumi.systems/api/interpreter?data=${enc("[out:json];node(1);out;")}`,
    headers: UA,
  },
  {
    label: "kumi real (UA)",
    url: `https://overpass.kumi.systems/api/interpreter?data=${enc(TINY)}`,
    headers: UA,
  },
  {
    label: "kumi real (no UA)",
    url: `https://overpass.kumi.systems/api/interpreter?data=${enc(TINY)}`,
    headers: PLAIN,
  },
  {
    label: "private.coffee tiny",
    url: `https://overpass.private.coffee/api/interpreter?data=${enc("[out:json];node(1);out;")}`,
    headers: UA,
  },
  {
    label: "mail.ru real",
    url: `https://maps.mail.ru/osm/tools/overpass/api/interpreter?data=${enc(TINY)}`,
    headers: UA,
  },
  {
    label: "osm.ch real",
    url: `https://overpass.osm.ch/api/interpreter?data=${enc(TINY)}`,
    headers: UA,
  },
];

export async function GET() {
  const results = [];
  for (const target of TARGETS) {
    const started = Date.now();
    try {
      const response = await fetch(target.url, {
        headers: target.headers,
        signal: AbortSignal.timeout(14000),
      });
      const body = await response.text();
      results.push({
        label: target.label,
        status: response.status,
        ms: Date.now() - started,
        bytes: body.length,
        body: body.replace(/\s+/g, " ").slice(0, 180),
      });
    } catch (error) {
      results.push({
        label: target.label,
        ms: Date.now() - started,
        error:
          error instanceof Error
            ? `${error.name}: ${error.message}`
            : "unknown",
      });
    }
  }
  return NextResponse.json(
    { results },
    { headers: { "cache-control": "no-store" } },
  );
}
