import { NextResponse } from "next/server";
import { fetchNearbyLots } from "@/lib/data/overpass";
import type { NearbyFeed } from "@/lib/data/nearby";

/**
 * Parking around an arbitrary point, so the nearby screen can follow the
 * visitor's real location instead of staying pinned to Mid Valley City.
 * Overpass is slow and rate limited, so identical ~1km cells are memoised for
 * ten minutes per instance and never cached when the lookup fell back.
 */

export const dynamic = "force-dynamic";

const CACHE_TTL_MS = 10 * 60 * 1000;
const RADIUS_M = 900;

const cache = new Map<string, { at: number; feed: NearbyFeed }>();

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return NextResponse.json({ error: "invalid coordinates" }, { status: 400 });
  }

  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return NextResponse.json(cached.feed, {
      headers: { "cache-control": "no-store" },
    });
  }

  const feed = await fetchNearbyLots({ lat, lng }, RADIUS_M);
  if (feed.source === "osm") cache.set(key, { at: Date.now(), feed });

  const body =
    params.get("debug") === "1" ? feed : { ...feed, attempts: undefined };
  return NextResponse.json(body, { headers: { "cache-control": "no-store" } });
}
