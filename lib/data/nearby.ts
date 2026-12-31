export type NearbyFilter = "all" | "free" | "covered" | "ev";

/** What it costs to leave the car here. Never guessed. */
export type FeeKind = "free" | "paid" | "mixed" | "unknown";

export type PlaceType = "mall" | "park" | "mosque" | "street" | "office";

export const PLACE_TYPE_LABEL: Record<PlaceType, string> = {
  mall: "Mall",
  park: "Park",
  mosque: "Mosque",
  street: "Street",
  office: "Office",
};

export type NearbyFeature = { label: string; short: string };

export type LatLng = { lat: number; lng: number };

export type NearbyLot = {
  id: string;
  name: string;
  address?: string;
  lat: number;
  lng: number;
  /** Bays, when the operator has recorded them. */
  capacity?: number;
  /** Tariff label, when the operator has recorded it. */
  rate?: string;
  /** Free, paid, or unknown — drives the Free filter and badge. */
  feeKind: FeeKind;
  /** Mall, park, mosque… shown next to the distance. */
  placeType?: PlaceType;
  /** PARKY drivers currently saved at this car park. Counted, never invented. */
  parkedNow?: number;
  features: NearbyFeature[];
  tags: Exclude<NearbyFilter, "all">[];
  source: "parky";
};

export type NearbyFeed = {
  lots: NearbyLot[];
  source: "parky";
  /** ISO timestamp of when the list was read. */
  updatedAt: string;
};

/** Where the map centres and how far we look, until we know where you are. */
/**
 * Only where the map's viewport starts before it frames the visible pins.
 * It is never used as a stand-in for the visitor's position — ranking needs
 * their real coordinates or nothing at all.
 */
export const NEARBY_MAP_VIEWPORT: LatLng = { lat: 3.1176, lng: 101.6774 };
export const NEARBY_RADIUS_M = 1200;

export const NEARBY_FILTERS: { key: NearbyFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "free", label: "Free" },
  { key: "covered", label: "Covered" },
  { key: "ev", label: "EV Charging" },
];

export const COVERED: NearbyFeature = { label: "Covered", short: "Covered" };
export const OPEN_AIR: NearbyFeature = { label: "Open air", short: "Open" };
export const EV: NearbyFeature = { label: "EV Charging", short: "EV" };
export const ALL_DAY: NearbyFeature = { label: "24 Hours", short: "24h" };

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
