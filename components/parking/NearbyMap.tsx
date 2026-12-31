"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng, NearbyLot } from "@/lib/data/nearby";
import { TILE_LAYER } from "@/lib/map/tiles";

type NearbyMapProps = {
  lots: NearbyLot[];
  origin: LatLng;
  /** True once the visitor's own position is known. */
  located: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Accessible name for the map canvas, in the driver's language. */
  ariaLabel: string;
  /** Formats a bay count ("1,200 bays") in the driver's language. */
  baysLabel: (bays: number) => string;
  /** The "You are here" tooltip, in the driver's language. */
  youLabel: string;
  className?: string;
};

const INK = "#29252B";
const PINK = "#F45B91";
const BERRY = "#B0245D";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tipMarkup(lot: NearbyLot, baysLabel: (bays: number) => string) {
  const meta = lot.capacity ? baysLabel(lot.capacity) : "";
  return `<span class="parky-tip__text">${escapeHtml(lot.name)}</span>${
    meta ? `<span class="parky-tip__meta">${meta}</span>` : ""
  }`;
}

/**
 * Real street map for the nearby screen. Pins are SVG circles with a permanent
 * label tooltip, so nothing depends on icon images loading.
 */
export function NearbyMap({
  lots,
  origin,
  located,
  selectedId,
  onSelect,
  ariaLabel,
  baysLabel,
  youLabel,
  className,
}: NearbyMapProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const pinsRef = useRef<LayerGroup | null>(null);
  const lRef = useRef<typeof import("leaflet") | null>(null);
  const markersRef = useRef(new Map<string, import("leaflet").CircleMarker>());
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  // Labels live in refs so re-renders with new closures don't rebuild the pins.
  const baysLabelRef = useRef(baysLabel);
  baysLabelRef.current = baysLabel;
  const youLabelRef = useRef(youLabel);
  youLabelRef.current = youLabel;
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

      L.tileLayer(TILE_LAYER.url, {
        maxZoom: TILE_LAYER.maxZoom,
        attribution: TILE_LAYER.attribution,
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

  // Sync pins with the visible lots (and with the selected one).
  useEffect(() => {
    const map = mapRef.current;
    const L = lRef.current;
    const pins = pinsRef.current;
    if (!map || !L || !pins) return;

    pins.clearLayers();
    markersRef.current.clear();

    lots.forEach((lot) => {
      const active = lot.id === selectedId;
      const point: [number, number] = [lot.lat, lot.lng];

      // Generous invisible-ish halo doubles as a comfortable touch target.
      const halo = L.circleMarker(point, {
        radius: active ? 22 : 17,
        stroke: false,
        fillColor: active ? BERRY : PINK,
        fillOpacity: active ? 0.2 : 0.14,
      });
      const dot = L.circleMarker(point, {
        radius: active ? 9.5 : 7.5,
        color: "#FFFFFF",
        weight: 2.5,
        fillColor: active ? BERRY : PINK,
        fillOpacity: 1,
      });

      dot.bindTooltip(tipMarkup(lot, baysLabelRef.current), {
        permanent: true,
        direction: "top",
        offset: [0, active ? -12 : -10],
        opacity: 1,
        className: `parky-tip${active ? " parky-tip--on" : ""}`,
      });

      const select = () => selectRef.current(lot.id);
      halo.on("click", select);
      dot.on("click", select);

      halo.addTo(pins);
      dot.addTo(pins);
      markersRef.current.set(lot.id, dot);
    });

    // The visitor's own position, in ink so it never reads as a car park.
    if (located) {
      const you = L.circleMarker([origin.lat, origin.lng], {
        radius: 6.5,
        color: "#FFFFFF",
        weight: 2.5,
        fillColor: INK,
        fillOpacity: 1,
      });
      you.bindTooltip(youLabelRef.current, {
        permanent: true,
        direction: "bottom",
        offset: [0, 8],
        opacity: 1,
        className: "parky-tip parky-tip--you",
      });
      you.addTo(pins);
    }
  }, [lots, selectedId, located, origin.lat, origin.lng, ready]);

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

  // Bring the selected pin into view.
  useEffect(() => {
    if (!selectedId) return;
    const dot = markersRef.current.get(selectedId);
    const map = mapRef.current;
    if (!dot || !map) return;
    map.panInside(dot.getLatLng(), { padding: [80, 80] });
  }, [selectedId, ready]);

  return (
    <div className={className}>
      <div
        ref={hostRef}
        className="h-full w-full"
        role="application"
        aria-label={ariaLabel}
      />
    </div>
  );
}
