-- PARKY · parking_sessions.zone
-- The Save My Parking flow captures floor, zone, bay and notes separately,
-- so zone gets its own column instead of overloading note.

alter table public.parking_sessions
  add column if not exists zone text;
