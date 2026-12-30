"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng, NearbyLot } from "@/lib/data/nearby";

type NearbyMapProps = {
  lots: NearbyLot[];
  origin: LatLng;
  /** True once the visitor's own position is known. */
  located: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  className?: string;
};

const TILE_URL =
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>';

function pinMarkup(lot: NearbyLot, active: boolean) {
  const meta = lot.capacity
    ? `${lot.capacity.toLocaleString("en-MY")} bays`
    : "";
  return `
    <div class="parky-pin${active ? " parky-pin--active" : ""}">
      <span class="parky-pin__dot" aria-hidden="true"></span>
      <span class="parky-pin__text">${lot.name}</span>
      ${meta ? `<span class="parky-pin__meta">${meta}</span>` : ""}
    </div>
  `;
}

/**
 * Real street map for the nearby screen: CARTO/OpenStreetMap tiles, one
 * branded pin per car park and a dot for the visitor. Leaflet is loaded in an
 * effect because it reaches for `window` at import time.
 */
export function NearbyMap({
  lots,
  origin,
  located,
  selectedId,
  onSelect,
  className,
}: NearbyMapProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const pinsRef = useRef<LayerGroup | null>(null);
  const lRef = useRef<typeof import("leaflet") | null>(null);
  const markersRef = useRef(
    new Map<
      string,
      { marker: import("leaflet").Marker; el: HTMLElement | null }
    >(),
  );
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  // Leaflet is created asynchronously, so effects that add layers wait for it.
  const [ready, setReady] = useState(false);

  // Create the map once.
  useEffect(() => {
    let disposed = false;
    const host = hostRef.current;
    if (!host) return;

    (async () => {
      const mod = await import("leaflet");
      const L = (mod.default ?? mod) as typeof import("leaflet");
      if (disposed || !host.isConnected) return;
      lRef.current = L;

      const map = L.map(host, {
        center: [origin.lat, origin.lng],
        zoom: 16,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
      });
      L.control.zoom({ position: "topright" }).addTo(map);

      L.tileLayer(TILE_URL, {
        subdomains: "abcd",
        maxZoom: 20,
        detectRetina: true,
        attribution: ATTRIBUTION,
      }).addTo(map);

      pinsRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      // Leaflet measures its container on creation; re-measure on resize.
      const observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(host);
      map.whenReady(() => map.invalidateSize());
      host.dataset.ready = "true";
      setReady(true);
    })();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      pinsRef.current = null;
      markersRef.current.clear();
      setReady(false);
    };
    // Only ever build the map once; positions and pins are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync pins with the visible lots.
  useEffect(() => {
    const map = mapRef.current;
    const L = lRef.current;
    const pins = pinsRef.current;
    if (!map || !L || !pins) return;

    pins.clearLayers();
    markersRef.current.clear();

    lots.forEach((lot) => {
      const active = lot.id === selectedId;
      const icon = L.divIcon({
        className: "parky-pin-wrap",
        html: pinMarkup(lot, active),
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      const marker = L.marker([lot.lat, lot.lng], {
        icon,
        title: lot.name,
        alt: lot.name,
        keyboard: true,
      });
      marker.on("click", () => selectRef.current(lot.id));
      marker.addTo(pins);
      const el = marker.getElement()?.querySelector(".parky-pin");
      markersRef.current.set(lot.id, {
        marker,
        el: (el as HTMLElement) ?? null,
      });
    });
  }, [lots, ready]);

  // Keep the map framed around everything that is showing.
  useEffect(() => {
    const map = mapRef.current;
    const L = lRef.current;
    if (!map || !L) return;

    const points: [number, number][] = lots.map((lot) => [lot.lat, lot.lng]);
    if (located) points.push([origin.lat, origin.lng]);
    if (points.length === 0) return;

    if (points.length === 1) {
      map.setView(points[0], 17, { animate: true });
      return;
    }
    map.fitBounds(L.latLngBounds(points).pad(0.28), {
      animate: true,
      maxZoom: 17,
    });
  }, [lots, located, origin.lat, origin.lng, ready]);

  // Flag the selected pin and bring it into view.
  useEffect(() => {
    markersRef.current.forEach(({ el }, id) => {
      el?.classList.toggle("parky-pin--active", id === selectedId);
    });
    if (!selectedId) return;
    const entry = markersRef.current.get(selectedId);
    const map = mapRef.current;
    if (!entry || !map) return;
    map.panInside(entry.marker.getLatLng(), { padding: [80, 80] });
  }, [selectedId, ready]);

  return (
    <div className={className}>
      <div
        ref={hostRef}
        className="h-full w-full"
        role="application"
        aria-label="Map of nearby car parks"
      />
    </div>
  );
}
