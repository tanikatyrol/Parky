"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { PickerMap } from "@/components/parking/PickerMap";
import { Field, Notice, fieldClass } from "@/components/settings/ui";
import { saveLocation, type PlaceState } from "@/lib/actions/places";
import { MAP_CENTER } from "@/lib/map/tiles";

const initialState: PlaceState = {};

export function AddPlaceForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    saveLocation,
    initialState,
  );
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!state.ok) return;
    formRef.current?.reset();
    setCoords(null);
    router.refresh();
  }, [state, router]);

  const useCurrent = () => {
    if (!navigator.geolocation) {
      setGeoError("This browser can't share your location.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocating(false);
        setGeoError(null);
      },
      () => {
        setLocating(false);
        setGeoError("We couldn't read your location. Drop a pin instead.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-gutter-md"
    >
      {state.error ? <Notice kind="error">{state.error}</Notice> : null}
      {state.ok ? <Notice kind="ok">Place saved.</Notice> : null}

      <input type="hidden" name="latitude" value={coords?.lat ?? ""} />
      <input type="hidden" name="longitude" value={coords?.lng ?? ""} />

      <Field
        label="Name"
        htmlFor="place-label"
        error={state.fieldErrors?.label}
        hint="Something you'll recognise later, like “Mid Valley — B2 lift lobby”."
      >
        <input
          id="place-label"
          name="label"
          type="text"
          required
          maxLength={80}
          placeholder="Weekend parking spot"
          className={fieldClass}
        />
      </Field>

      <Field label="Address" htmlFor="place-address" hint="Optional.">
        <input
          id="place-address"
          name="address"
          type="text"
          placeholder="Lingkaran Syed Putra, Kuala Lumpur"
          className={fieldClass}
        />
      </Field>

      <div className="flex flex-col gap-gutter-xs">
        <span className="font-sans text-label-lg text-ink">Pin on the map</span>
        <PickerMap
          value={coords}
          center={MAP_CENTER}
          label="Saved place"
          onChange={setCoords}
          className="h-44 w-full rounded-md border border-line bg-canvas"
        />
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={useCurrent}
            disabled={locating}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-pale px-3 font-sans text-label-sm text-berry transition-colors duration-[120ms] hover:bg-pale-high disabled:opacity-60"
          >
            <Icon name="locate" className="h-4 w-4" strokeWidth={2} />
            {locating ? "Finding you…" : "Use current location"}
          </button>
          {coords ? (
            <span className="font-mono text-[11px] tabular-nums text-ink-variant">
              {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </span>
          ) : (
            <span className="font-sans text-label-sm text-ink-secondary">
              Optional — the name alone is enough.
            </span>
          )}
        </div>
        {geoError ? (
          <span className="font-sans text-label-sm text-error">{geoError}</span>
        ) : null}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="btn-primary min-h-11 px-gutter-lg"
        >
          {pending ? (
            "Saving…"
          ) : (
            <>
              <Icon name="plus" className="h-4 w-4" strokeWidth={2.5} />
              Save place
            </>
          )}
        </button>
      </div>
    </form>
  );
}
