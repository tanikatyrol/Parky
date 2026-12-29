export type NearbyFilter = "all" | "covered" | "ev" | "24h";

export type NearbyFeature = { label: string; short: string };

export type NearbyLot = {
  id: string;
  name: string;
  /** Walking distance label, e.g. "180m". */
  distance: string;
  features: NearbyFeature[];
  baysFree: number;
  rate: string;
  tags: Exclude<NearbyFilter, "all">[];
  /** First result carries the solid "Park & Save" button. */
  featured?: boolean;
};

export const NEARBY_FILTERS: { key: NearbyFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "covered", label: "Covered" },
  { key: "ev", label: "EV Charging" },
  { key: "24h", label: "24 Hours" },
];

const COVERED: NearbyFeature = { label: "Covered", short: "Covered" };
const EV: NearbyFeature = { label: "EV Charging", short: "EV" };
const ALL_DAY: NearbyFeature = { label: "24 Hours", short: "24h" };

/**
 * Curated demo availability around Mid Valley City. Swap this for a live
 * parking API once one is connected — the view only needs the same shape.
 */
export const NEARBY_LOTS: NearbyLot[] = [
  {
    id: "mid-valley-megamall",
    name: "Mid Valley Megamall",
    distance: "180m",
    features: [COVERED, EV],
    baysFree: 42,
    rate: "RM 3.00 / hr",
    tags: ["covered", "ev", "24h"],
    featured: true,
  },
  {
    id: "the-gardens-mall",
    name: "The Gardens Mall",
    distance: "320m",
    features: [COVERED, EV],
    baysFree: 18,
    rate: "RM 4.00 / hr",
    tags: ["covered", "ev"],
  },
  {
    id: "kl-eco-city",
    name: "KL Eco City",
    distance: "650m",
    features: [COVERED, ALL_DAY],
    baysFree: 31,
    rate: "RM 2.50 / hr",
    tags: ["covered", "24h"],
  },
];
