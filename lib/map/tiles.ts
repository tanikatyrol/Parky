import type { LatLng } from "@/lib/data/nearby";

/**
 * Esri World Street Map. Served without a key or token, carries real street and
 * POI labels (malls included), and stays legible under PARKY's berry pins.
 *
 * CARTO's `basemaps.cartocdn.com` was the first choice but now stamps every tile
 * with "API KEY REQUIRED", so it is not usable without a paid key.
 */
export const TILE_LAYER = {
  url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
  attribution:
    'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a> — Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
  maxZoom: 19,
} as const;

/** Where PARKY looks when it has no better idea (Mid Valley, Klang Valley). */
export const MAP_CENTER: LatLng = { lat: 3.1176, lng: 101.6774 };
