import {
  ALL_DAY,
  COVERED,
  EV,
  FALLBACK_LOTS,
  NEARBY_ORIGIN,
  NEARBY_RADIUS_M,
  OPEN_AIR,
  type LatLng,
  type NearbyFeature,
  type NearbyFeed,
  type NearbyLot,
} from "./nearby";

/**
 * Real parking around a point, read from OpenStreetMap through Overpass.
 * Everything here is defensive: a slow or unhappy mirror, a missing tag or a
 * timeout all fall back to the curated list rather than an empty screen.
 */

const ENDPOINTS = [
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass-api.de/api/interpreter",
];

/** Overpass is slow under load; give it room, then fall back to the save list. */
const TIMEOUT_MS = 12000;
const MAX_LOTS = 14;

export type MirrorAttempt = {
  endpoint: string;
  ms: number;
  status?: number;
  error?: string;
  lots?: number;
};

type OsmTags = Record<string, string | undefined>;

type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: OsmTags;
};

function query(center: LatLng, radius: number) {
  const around = `(around:${Math.round(radius)},${center.lat},${center.lng})`;
  // Named car parks only: that is what the screen can actually show, and the
  // name filter keeps the answer small enough to arrive quickly.
  return `[out:json][timeout:25];
(
  nwr["amenity"="parking"]["name"]${around};
  nwr["amenity"="parking"]["operator"]${around};
);
out center tags 120;`;
}

function numberFrom(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number.parseInt(value.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function isCovered(tags: OsmTags) {
  const kind = (tags.parking ?? "").toLowerCase();
  if (
    [
      "multi-storey",
      "underground",
      "roofed",
      "building",
      "garage_boxes",
    ].includes(kind)
  ) {
    return true;
  }
  if (tags.covered === "yes") return true;
  const coveredRatio = tags["parking:covered"] ?? "";
  return /^(yes|all)/.test(coveredRatio);
}

function isOpenAir(tags: OsmTags) {
  const kind = (tags.parking ?? "").toLowerCase();
  return kind === "surface" || kind === "street_side" || kind === "lane";
}

function hasCharging(tags: OsmTags) {
  if (Number(tags["capacity:charging"] ?? 0) > 0) return true;
  if (tags["parking:charging"] === "yes") return true;
  return Object.keys(tags).some((key) => key.startsWith("socket:"));
}

function isAllDay(tags: OsmTags) {
  return (tags.opening_hours ?? "").replace(/\s/g, "").includes("24/7");
}

function feeFrom(tags: OsmTags): NearbyLot["fee"] {
  if (tags.fee === "no") return "free";
  if (tags.fee === "yes") return "paid";
  return undefined;
}

/** The free-text price OSM keeps, e.g. "RM 2.00 per hour". */
function rateFrom(tags: OsmTags) {
  const raw = tags.charge ?? tags["fee:hourly"] ?? tags["parking:fee"];
  if (!raw || raw === "yes" || raw === "no") return undefined;
  return raw.replace(/\s+/g, " ").trim().slice(0, 32);
}

function coordsOf(element: OsmElement): LatLng | null {
  if (typeof element.lat === "number" && typeof element.lon === "number") {
    return { lat: element.lat, lng: element.lon };
  }
  if (element.center) {
    return { lat: element.center.lat, lng: element.center.lon };
  }
  return null;
}

/** Pure parser so the OSM shape can be tested without the network. */
export function parseParkingElements(elements: OsmElement[]): NearbyLot[] {
  const byName = new Map<string, NearbyLot>();

  for (const element of elements) {
    const tags = element.tags ?? {};
    const name = (tags.name ?? tags.operator ?? "").trim();
    const point = coordsOf(element);
    if (!name || !point) continue;

    const features: NearbyFeature[] = [];
    const lotTags: NearbyLot["tags"] = [];

    if (isCovered(tags)) {
      features.push(COVERED);
      lotTags.push("covered");
    } else if (isOpenAir(tags)) {
      features.push(OPEN_AIR);
    }
    if (hasCharging(tags)) {
      features.push(EV);
      lotTags.push("ev");
    }
    if (isAllDay(tags)) {
      features.push(ALL_DAY);
      lotTags.push("24h");
    }

    const lot: NearbyLot = {
      id: `osm-${element.type}-${element.id}`,
      name,
      lat: point.lat,
      lng: point.lng,
      capacity: numberFrom(tags.capacity),
      rate: rateFrom(tags),
      fee: feeFrom(tags),
      features,
      tags: lotTags,
      source: "osm",
    };

    // The same mall often appears as a node, a way and a relation; keep the
    // richest record per name.
    const key = name.toLowerCase();
    const score = (candidate: NearbyLot) =>
      (candidate.capacity ?? 0) + candidate.features.length * 25;
    const existing = byName.get(key);
    if (!existing || score(lot) > score(existing)) byName.set(key, lot);
  }

  return [...byName.values()]
    .sort(
      (a, b) =>
        (b.capacity ?? 0) - (a.capacity ?? 0) || a.name.localeCompare(b.name),
    )
    .slice(0, MAX_LOTS);
}

async function askMirror(
  endpoint: string,
  center: LatLng,
  radius: number,
): Promise<{ lots: NearbyLot[] | null; attempt: MirrorAttempt }> {
  const started = Date.now();
  const attempt: MirrorAttempt = { endpoint, ms: 0 };
  const url = `${endpoint}?data=${encodeURIComponent(query(center, radius))}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    // GET rather than POST: it is the form Overpass documents, it survives
    // proxies and it can be cached by the Next data cache.
    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent": "PARKY/1.0 (+https://getparky.vercel.app)",
      },
      signal: controller.signal,
      next: { revalidate: 3600, tags: ["nearby-parking"] },
    });
    attempt.status = response.status;
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      attempt.error =
        detail.replace(/\s+/g, " ").trim().slice(0, 160) || "no body";
      return { lots: null, attempt };
    }
    const payload = (await response.json()) as { elements?: OsmElement[] };
    if (!Array.isArray(payload.elements)) {
      attempt.error = "no elements";
      return { lots: null, attempt };
    }
    const lots = parseParkingElements(payload.elements);
    attempt.lots = lots.length;
    return { lots, attempt };
  } catch (error) {
    attempt.error = error instanceof Error ? error.message : "unknown";
    return { lots: null, attempt };
  } finally {
    clearTimeout(timer);
    attempt.ms = Date.now() - started;
  }
}

/**
 * Live parking around `center`. Cached for an hour per point in the Next data
 * cache, so a page view costs at most one upstream read.
 */
export async function fetchNearbyLots(
  center: LatLng = NEARBY_ORIGIN,
  radius: number = NEARBY_RADIUS_M,
): Promise<NearbyFeed> {
  const attempts: MirrorAttempt[] = [];

  for (const endpoint of ENDPOINTS) {
    const { lots, attempt } = await askMirror(endpoint, center, radius);
    attempts.push(attempt);
    if (lots && lots.length > 0) {
      return {
        lots,
        source: "osm",
        attempts,
        updatedAt: new Date().toISOString(),
      };
    }
  }

  return {
    lots: FALLBACK_LOTS,
    source: "curated",
    attempts,
    updatedAt: new Date().toISOString(),
  };
}
