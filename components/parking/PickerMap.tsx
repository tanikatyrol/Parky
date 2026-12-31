"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/data/nearby";

type PickerMapProps = {
  /** Where the pin is, or null when nothing has been dropped yet. */
  value: LatLng | null;
  /** Where to look before a pin exists. */
  center: LatLng;
  label?: string;
  onChange: (next: LatLng) => void;
  className?: string;
};

const TILE_URL =
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>';

function pinMarkup(label: string) {
  const text = label.trim() || "Dropped pin";
  return `
    <div class="parky-pin parky-pin--active">
      <span class="parky-pin__dot" aria-hidden="true"></span>
      <span class="parky-pin__text">${text}</span>
    </div>
  `;
}

/**
 * Single-pin map for the Save Parking flow: drag the pin, tap anywhere, or let
 * "Use Current Location" place it. Leaflet is imported in an effect because it
 * touches `window` on load.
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
  const markerRef = useRef<Marker | null>(null);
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
      L.tileLayer(TILE_URL, {
        subdomains: "abcd",
        maxZoom: 20,
        detectRetina: true,
        attribution: ATTRIBUTION,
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
      markerRef.current = null;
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
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (!markerRef.current) {
      const icon = L.divIcon({
        className: "parky-pin-wrap",
        html: pinMarkup(label),
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      const marker = L.marker([value.lat, value.lng], {
        icon,
        draggable: true,
        keyboard: true,
        title: "Parked here",
      });
      marker.on("dragend", () => {
        const point = marker.getLatLng();
        changeRef.current({ lat: point.lat, lng: point.lng });
      });
      marker.addTo(map);
      markerRef.current = marker;
      map.flyTo([value.lat, value.lng], Math.max(map.getZoom(), 16), {
        duration: 0.6,
      });
      return;
    }

    markerRef.current.setLatLng([value.lat, value.lng]);
    // Bring the pin into view when it moves somewhere else entirely
    // (geolocation, or a facility picked from the list).
    const target = L.latLng(value.lat, value.lng);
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
