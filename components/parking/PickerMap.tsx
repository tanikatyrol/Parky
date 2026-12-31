"use client";

import { useEffect, useRef, useState } from "react";
import type {
  Map as LeafletMap,
  Marker,
  CircleMarker,
  LatLng as LeafletLatLng,
} from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/data/nearby";
import { TILE_LAYER } from "@/lib/map/tiles";

type PickerMapProps = {
  /** Where the pin is, or null when nothing has been dropped yet. */
  value: LatLng | null;
  /** Where to look before a pin exists. */
  center: LatLng;
  label?: string;
  onChange: (next: LatLng) => void;
  className?: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Single-pin map for the Save Parking flow: tap anywhere, drag the pin, or let
 * "Use Current Location" place it. The pin is an SVG circle with a label
 * tooltip, so it needs no icon images and always sits exactly on the point.
 */
export function PickerMap({
  value,
  center,
  label = "",
  onChange,
  className,
}: PickerMapProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const dotRef = useRef<CircleMarker | null>(null);
  const handleRef = useRef<Marker | null>(null);
  const lRef = useRef<typeof import("leaflet") | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const [ready, setReady] = useState(false);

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
        center: [center.lat, center.lng],
        zoom: 16,
        zoomControl: false,
        scrollWheelZoom: false,
      });
      L.control.zoom({ position: "topright" }).addTo(map);
      L.tileLayer(TILE_LAYER.url, {
        maxZoom: TILE_LAYER.maxZoom,
        attribution: TILE_LAYER.attribution,
      }).addTo(map);

      // Tapping the map drops the pin there.
      map.on("click", (event) => {
        changeRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
      });

      mapRef.current = map;
      const observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(host);
      map.whenReady(() => map.invalidateSize());
      setReady(true);
    })();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      dotRef.current = null;
      handleRef.current = null;
      setReady(false);
    };
    // Build once: the pin syncs below, and `center` only seeds the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the pin in step with the form value.
  useEffect(() => {
    const map = mapRef.current;
    const L = lRef.current;
    if (!map || !L || !ready) return;

    if (!value) {
      dotRef.current?.remove();
      handleRef.current?.remove();
      dotRef.current = null;
      handleRef.current = null;
      return;
    }

    if (!dotRef.current) {
      const point: [number, number] = [value.lat, value.lng];

      const dot = L.circleMarker(point, {
        radius: 11,
        color: "#FFFFFF",
        weight: 3,
        fillColor: "#B0245D",
        fillOpacity: 1,
      });
      dot.bindTooltip(
        `<span class="parky-tip__text">${escapeHtml(
          label.trim() || "Dropped pin",
        )}</span>`,
        {
          permanent: true,
          direction: "top",
          offset: [0, -13],
          opacity: 1,
          className: "parky-tip parky-tip--on parky-tip--pin",
        },
      );
      dot.addTo(map);

      // An invisible, comfortably sized handle so the pin can be dragged on a
      // phone without hunting for an 8px target.
      const handle = L.marker(point, {
        draggable: true,
        keyboard: false,
        zIndexOffset: 600,
        title: "Drag to move the pin",
        icon: L.divIcon({
          className: "parky-drag-handle",
          html: "",
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        }),
      });
      handle.on("drag", () => {
        const next = handle.getLatLng();
        dot.setLatLng(next);
      });
      handle.on("dragend", () => {
        const next = handle.getLatLng();
        changeRef.current({ lat: next.lat, lng: next.lng });
      });
      handle.addTo(map);

      dotRef.current = dot;
      handleRef.current = handle;

      map.flyTo(point, Math.max(map.getZoom(), 16), { duration: 0.6 });
      return;
    }

    const target: LeafletLatLng = L.latLng(value.lat, value.lng);
    dotRef.current.setLatLng(target);
    handleRef.current?.setLatLng(target);
    dotRef.current.setTooltipContent(
      `<span class="parky-tip__text">${escapeHtml(
        label.trim() || "Dropped pin",
      )}</span>`,
    );

    // Bring the pin into view when it moves somewhere else entirely
    // (geolocation, or a facility picked from the near list).
    if (!map.getBounds().pad(-0.15).contains(target)) {
      map.panTo(target, { animate: true, duration: 0.5 });
    }
  }, [value, ready, label]);

  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <div
        ref={hostRef}
        className="h-full w-full"
        role="application"
        aria-label="Map of the parking location"
      />
      {!value ? (
        <p className="pointer-events-none absolute inset-x-0 bottom-2 z-[500] mx-auto w-fit rounded-full bg-surface/92 px-3 py-1 font-sans text-label-sm text-berry shadow-card backdrop-blur">
          Tap the map to drop a pin
        </p>
      ) : null}
    </div>
  );
}
