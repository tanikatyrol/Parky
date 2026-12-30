export type NearbyFilter = "all" | "covered" | "ev" | "24h";

export type NearbyFeature = { label: string; short: string };

export type LatLng = { lat: number; lng: number };

export type NearbyLot = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** Bays, when the source records them. */
  capacity?: number;
  /** Hourly rate / charge exactly as the source records it. */
  rate?: string;
  /** "free" when the source says fee=no. */
  fee?: "free" | "paid";
  features: NearbyFeature[];
  tags: Exclude<NearbyFilter, "all">[];
  /** OSM-derived rows are live; curated rows are the offline fallback. */
  source: "osm" | "curated";
};

export type NearbyFeed = {
  lots: NearbyLot[];
  source: "osm" | "curated";
  /** ISO timestamp of when the upstream data was last read. */
  updatedAt: string;
  /** Upstream diagnostics; only serialised by /api/nearby?debug=1. */
  attempts?: unknown[];
};

/** Where the map centres and how far we look, until we know where you are. */
export const NEARBY_ORIGIN: LatLng = { lat: 3.1176, lng: 101.6774 };
export const NEARBY_ORIGIN_LABEL = "Mid Valley City";
export const NEARBY_RADIUS_M = 1200;

export const NEARBY_FILTERS: { key: NearbyFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "covered", label: "Covered" },
  { key: "ev", label: "EV Charging" },
  { key: "24h", label: "24 Hours" },
];

export const COVERED: NearbyFeature = { label: "Covered", short: "Covered" };
export const OPEN_AIR: NearbyFeature = { label: "Open air", short: "Open" };
export const EV: NearbyFeature = { label: "EV Charging", short: "EV" };
export const ALL_DAY: NearbyFeature = { label: "24 Hours", short: "24h" };

/**
 * Offline fallback: three real venues around Mid Valley City, with the
 * coordinates of their car park entrances. Used only when the live
 * OpenStreetMap query fails, so the screen is never empty. Costs and bay
 * counts are deliberately left blank rather than invented — PARKY only shows
 * numbers it can actually source.
 */
export const FALLBACK_LOTS: NearbyLot[] = [
  {
    id: "curated-mid-valley-megamall",
    name: "Mid Valley Megamall",
    lat: 3.11727,
    lng: 101.67676,
    features: [COVERED, EV],
    tags: ["covered", "ev"],
    source: "curated",
  },
  {
    id: "curated-the-gardens-mall",
    name: "The Gardens Mall",
    lat: 3.11524,
    lng: 101.67498,
    features: [COVERED, EV],
    tags: ["covered", "ev"],
    source: "curated",
  },
  {
    id: "curated-kl-eco-city",
    name: "KL Eco City",
    lat: 3.11864,
    lng: 101.66966,
    features: [COVERED, ALL_DAY],
    tags: ["covered", "24h"],
    source: "curated",
  },
];

const EARTH_RADIUS_M = 6371000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Straight-line distance in metres between two points. */
export function distanceMeters(from: LatLng, to: LatLng) {
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** "180 m" up to a kilometre, then "1.2 km". */
export function formatDistance(meters: number) {
  if (!Number.isFinite(meters)) return "";
  if (meters < 1000) {
    const rounded = Math.max(10, Math.round(meters / 10) * 10);
    return `${rounded} m`;
  }
  return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
}

export function formatCapacity(bays: number) {
  return `${bays.toLocaleString("en-MY")} ${bays === 1 ? "bay" : "bays"}`;
}
