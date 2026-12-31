import type { SupabaseClient } from "@supabase/supabase-js";

export type VehicleType = "car" | "suv" | "motorcycle" | "van" | "ev" | "other";

export type Vehicle = {
  id: string;
  user_id: string;
  nickname: string | null;
  make: string;
  model: string;
  plate: string;
  colour: string | null;
  vehicle_type: VehicleType;
  photo_url: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type ParkingSession = {
  id: string;
  user_id: string;
  vehicle_id: string | null;
  place_name: string;
  address: string | null;
  bay_code: string | null;
  floor_level: string | null;
  zone: string | null;
  note: string | null;
  photo_url: string | null;
  latitude: number | null;
  longitude: number | null;
  started_at: string;
  ended_at: string | null;
  fee_cents: number | null;
  currency: string;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  home_city: string | null;
  notifications_enabled: boolean;
  language?: string | null;
  created_at?: string | null;
};

export type ActionResult<T = undefined> =
  { ok: true; data?: T } | { ok: false; error: string };

export type Db = SupabaseClient;
