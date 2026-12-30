import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TARGETS = [
  "https://overpass-api.de/api/status",
  "https://overpass-api.de/api/interpreter?data=%5Bout%3Ajson%5D%3Bnode(1)%3Bout%3B",
  "https://overpass.kumi.systems/api/status",
  "https://overpass-api.de/api/interpreter?data=%5Bout%3Ajson%5D%3Bnwr%5B%22amenity%22%3D%22parking%22%5D%5B%22name%22%5D(around%3A900%2C3.1176%2C101.6774)%3Bout%20center%20tags%20120%3B",
];

export async function GET() {
  const results = [];
  for (const target of TARGETS) {
    const started = Date.now();
    try {
      const response = await fetch(target, {
        headers: {
          accept: "application/json",
          "user-agent": "PARKY/1.0 (+https://getparky.vercel.app)",
        },
        signal: AbortSignal.timeout(14000),
      });
      const body = await response.text();
      results.push({
        target: target.slice(0, 96),
        status: response.status,
        ms: Date.now() - started,
        bytes: body.length,
        body: body.slice(0, 220),
      });
    } catch (error) {
      results.push({
        target: target.slice(0, 96),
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
