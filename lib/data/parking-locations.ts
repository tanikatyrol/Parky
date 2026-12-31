import { createClient } from "@/lib/supabase/server";
import {
  ALL_DAY,
  COVERED,
  EV,
  type NearbyFeed,
  type NearbyLot,
} from "./nearby";

/**
 * The car parks PARKY knows about, read from `parking_locations`, joined with
 * live activity from PARKY's own parking sessions.
 *
 * Why not a public availability API: Kuala Lumpur mall car parks do not publish
 * live bay counts, and OpenStreetMap barely maps them (a 900m scan around Mid
 * Valley returns one named car park). So the list carries real places with real
 * coordinates, real operator features, and counts that come from PARKY itself —
 * never a number we made up. Capacity and rates are shown only when the row has
 * them, and the table is editable by the operator.
 */

type LocationRow = {
  id: string;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  capacity: number | null;
  rate_label: string | null;
  covered: boolean | null;
  ev: boolean | null;
  all_day: boolean | null;
  fee_kind: string | null;
  place_type: string | null;
};

type ActivityRow = {
  place_key: string;
  parked_now: number;
  last_saved: string | null;
};

export const LOCATION_COLUMNS =
  "id,name,address,lat,lng,capacity,rate_label,covered,ev,all_day,fee_kind,place_type";

const FEE_KINDS = new Set(["free", "paid", "mixed", "unknown"]);

/** Pure mapping step, so the shape can be checked without a database. */
export function toLots(
  rows: LocationRow[],
  activity: ActivityRow[] = [],
): NearbyLot[] {
  const live = new Map(
    activity.map((row) => [row.place_key, Number(row.parked_now) || 0]),
  );

  return rows.map((row) => {
    const features = [];
    const tags: NearbyLot["tags"] = [];
    if (row.covered !== false) {
      features.push(COVERED);
      tags.push("covered");
    }
    if (row.ev) {
      features.push(EV);
      tags.push("ev");
    }
    if (row.all_day) {
      features.push(ALL_DAY);
    }

    const feeKind = (
      row.fee_kind && FEE_KINDS.has(row.fee_kind) ? row.fee_kind : "unknown"
    ) as NearbyLot["feeKind"];

    if (feeKind === "free") tags.push("free");

    return {
      id: row.id,
      name: row.name,
      address: row.address ?? undefined,
      lat: row.lat,
      lng: row.lng,
      capacity: row.capacity ?? undefined,
      rate: row.rate_label ?? undefined,
      feeKind,
      placeType: (row.place_type ?? undefined) as NearbyLot["placeType"],
      parkedNow: live.get(row.name.trim().toLowerCase()) ?? 0,
      features,
      tags,
      source: "parky" as const,
    };
  });
}

export async function fetchNearbyLots(): Promise<NearbyFeed> {
  const supabase = await createClient();

  const [{ data: locations, error }, { data: activity }] = await Promise.all([
    supabase
      .from("parking_locations")
      .select(LOCATION_COLUMNS)
      .order("name", { ascending: true }),
    supabase.rpc("parking_activity"),
  ]);

  if (error || !locations || locations.length === 0) {
    return { lots: [], source: "parky", updatedAt: new Date().toISOString() };
  }

  return {
    lots: toLots(locations as LocationRow[], (activity ?? []) as ActivityRow[]),
    source: "parky",
    updatedAt: new Date().toISOString(),
  };
}
