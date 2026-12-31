"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { PickerMap } from "@/components/parking/PickerMap";
import { saveParkingSpot, type ParkingFormState } from "@/lib/actions/parking";
import {
  distanceMeters,
  formatDistance,
  type NearbyLot,
} from "@/lib/data/nearby";
import { MAP_CENTER } from "@/lib/map/tiles";
import type { Vehicle } from "@/lib/types";

const STEPS = [
  {
    n: 1,
    short: "Select Vehicle",
    title: "Which car did you park today?",
    copy: "Choose the vehicle you want PARKY to remember.",
  },
  {
    n: 2,
    short: "Facility",
    title: "Where did you park?",
    copyMobile: "Search for the mall, building, or use your current location.",
    copyDesktop: "Enter the parking facility or use your current location.",
  },
  {
    n: 3,
    short: "Spot Details",
    title: "Let's remember your parking spot.",
    copyMobile:
      "Add your floor, zone, and bay so finding your car is effortless.",
    copyDesktop: "Record your floor, zone, and bay number.",
  },
  {
    n: 4,
    short: "Photos",
    title: "Take a quick photo!",
    copyMobile:
      "Snap a picture of your parking bay or nearby signs to help you remember.",
    copyDesktop: "Snap a picture of your parking bay or nearby signs.",
  },
] as const;

const inputClass =
  "w-full min-h-12 rounded-md border border-line bg-surface px-gutter-md py-3 font-sans text-body-md text-ink placeholder:text-ink-variant focus:border-berry focus:outline-none";
const labelClass = "font-sans text-label-lg text-ink";

const initialState: ParkingFormState = {};

export function SaveParkingFlow({
  vehicles,
  initialPlace,
  nearby = [],
}: {
  vehicles: Vehicle[];
  initialPlace?: string;
  nearby?: NearbyLot[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveParkingSpot,
    initialState,
  );

  const [step, setStep] = useState(1);
  const [vehicleId, setVehicleId] = useState<string | null>(
    vehicles.find((vehicle) => vehicle.is_default)?.id ??
      vehicles[0]?.id ??
      null,
  );
  const [placeName, setPlaceName] = useState(initialPlace ?? "");
  const [floor, setFloor] = useState("");
  const [zone, setZone] = useState("");
  const [bay, setBay] = useState("");
  const [note, setNote] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locating, setLocating] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);

  // Coming from the nearby list with ?place=… — put that car park on the map
  // straight away, so the pin and the name agree.
  useEffect(() => {
    if (!initialPlace) return;
    const needle = initialPlace.trim().toLowerCase();
    if (!needle) return;
    const match = nearby.find((lot) => lot.name.toLowerCase().includes(needle));
    if (match) setCoords({ lat: match.lat, lng: match.lng });
    // Runs once on mount; later typing handles its own pin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const current = STEPS[step - 1];
  const copy = "copy" in current ? current.copy : current.copyMobile;

  // The closest car park PARKY knows about, if the pin is basically on it.
  const nearbyMatch = (() => {
    if (!coords || nearby.length === 0) return null;
    let best: { lot: NearbyLot; distance: number } | null = null;
    for (const lot of nearby) {
      const distance = distanceMeters(coords, lot);
      if (!best || distance < best.distance) best = { lot, distance };
    }
    return best && best.distance <= 250 ? best : null;
  })();

  const goTo = (next: number) => {
    setStepError(null);
    setStep(Math.min(Math.max(next, 1), 4));
  };

  const onBack = () => {
    if (step > 1) goTo(step - 1);
    else router.push("/home");
  };

  const onNext = () => {
    if (step === 1 && !vehicleId) {
      setStepError("Choose the car you parked.");
      return;
    }
    if (step === 2) {
      if (!placeName.trim() && coords) {
        setPlaceName("Dropped pin");
        goTo(step + 1);
        return;
      }
      if (!placeName.trim()) {
        setStepError("Tell PARKY where you parked, or drop a pin on the map.");
        return;
      }
    }
    goTo(step + 1);
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStepError(
        "This browser can't share your location. Type the facility instead.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setPlaceName((name) => name.trim() || "My current location");
        setLocating(false);
        setStepError(null);
      },
      () => {
        setLocating(false);
        setStepError(
          "We couldn't read your location. Type the facility instead.",
        );
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const openPhotoPicker = (capture: boolean) => {
    const input = fileInput.current;
    if (!input) return;
    if (capture) input.setAttribute("capture", "environment");
    else input.removeAttribute("capture");
    input.click();
  };

  const onPhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setPhotoName(null);
      setPhotoPreview(null);
      return;
    }
    setPhotoName(file.name);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (fileInput.current) fileInput.current.value = "";
    setPhotoName(null);
    setPhotoPreview(null);
  };

  const submitLabel =
    step === 4 ? (pending ? "Saving…" : "Save Parking Spot") : "Continue";

  return (
    <form action={formAction} className="flex flex-col gap-gutter-lg">
      {/* Hidden payload — every step's data travels with the submit */}
      <input type="hidden" name="vehicle_id" value={vehicleId ?? ""} />
      <input type="hidden" name="place_name" value={placeName} />
      <input type="hidden" name="floor_level" value={floor} />
      <input type="hidden" name="zone" value={zone} />
      <input type="hidden" name="bay_code" value={bay} />
      <input type="hidden" name="note" value={note} />
      <input type="hidden" name="latitude" value={coords?.lat ?? ""} />
      <input type="hidden" name="longitude" value={coords?.lng ?? ""} />

      {/* ------------------------------- Mobile header ------------------------------- */}
      <header className="flex flex-col gap-gutter-md lg:hidden">
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </button>

          <span className="rounded-full bg-pale px-3 py-1 font-sans text-label-sm tabular-nums text-berry">
            Step {step} of 4
          </span>

          <button
            type="button"
            onClick={() => router.push("/home")}
            aria-label="Close"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink-variant shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={`h-1.5 rounded-full ${index <= step ? "bg-berry" : "bg-pale-high"}`}
            />
          ))}
        </div>
      </header>

      {/* ------------------------------ Desktop header ------------------------------- */}
      <header className="hidden flex-wrap items-center justify-between gap-gutter-md lg:flex">
        <div>
          <h1 className="font-display text-headline-lg text-ink">
            Save My Parking
          </h1>
          <p className="font-sans text-body-lg text-ink-variant">
            Remember your exact parking spot in four quick steps.
          </p>
        </div>
        <span className="rounded-full bg-pale px-3.5 py-1.5 font-sans text-label-sm tabular-nums text-berry">
          Step {step} of 4
        </span>
      </header>

      <div
        className="hidden grid-cols-4 gap-gutter-sm lg:grid"
        role="tablist"
        aria-label="Save parking steps"
      >
        {STEPS.map((item) => {
          const active = item.n === step;
          return (
            <button
              key={item.n}
              type="button"
              role="tab"
              id={`save-step-tab-${item.n}`}
              aria-selected={active}
              aria-controls="save-step-panel"
              onClick={() => goTo(item.n)}
              className={`rounded-lg bg-surface p-3.5 text-left transition-colors duration-[120ms] ${
                active
                  ? "border-2 border-berry shadow-card"
                  : "border border-line hover:bg-pale"
              }`}
            >
              <span
                className={`block font-sans text-label-sm ${active ? "text-berry" : "text-ink-variant"}`}
              >
                Step {item.n}
              </span>
              <span className="block font-sans text-title-md text-ink">
                {item.short}
              </span>
            </button>
          );
        })}
      </div>

      {/* ---------------------------------- Panel ----------------------------------- */}
      <section
        id="save-step-panel"
        role="tabpanel"
        aria-labelledby={`save-step-tab-${step}`}
        className="flex flex-col gap-gutter-md lg:rounded-xl lg:bg-surface lg:p-gutter-lg lg:shadow-card"
      >
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-headline-lg-mobile text-ink lg:text-headline-md">
            {current.title}
          </h2>
          <p className="font-sans text-body-md text-ink-variant">
            {"copyMobile" in current ? (
              <>
                <span className="lg:hidden">{current.copyMobile}</span>
                <span className="hidden lg:inline">{current.copyDesktop}</span>
              </>
            ) : (
              copy
            )}
          </p>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-error/30 bg-canvas px-3 py-2 font-sans text-body-md text-error"
          >
            {state.error}
          </p>
        ) : null}

        {/* Step 1 · Select vehicle */}
        {step === 1 ? (
          <div className="flex flex-col gap-gutter-sm">
            {vehicles.length === 0 ? (
              <div className="flex flex-col items-center gap-gutter-sm rounded-xl bg-surface p-gutter-lg text-center shadow-card">
                <p className="font-sans text-body-md text-ink-variant">
                  You haven&rsquo;t added a vehicle yet — PARKY needs one to
                  remember this spot.
                </p>
                <Link
                  href="/garage/new"
                  className="inline-flex min-h-11 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg font-sans text-label-lg text-white"
                >
                  <Icon name="plus" className="h-5 w-5" strokeWidth={2} />
                  Add Vehicle
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-gutter-sm lg:grid-cols-2 lg:gap-gutter-md">
                {vehicles.map((vehicle) => {
                  const active = vehicle.id === vehicleId;
                  const name =
                    vehicle.nickname?.trim() ||
                    `${vehicle.make} ${vehicle.model}`;

                  return (
                    <button
                      key={vehicle.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setVehicleId(vehicle.id);
                        setStepError(null);
                      }}
                      className={`flex items-center gap-gutter-md rounded-xl p-gutter-md text-left transition-colors duration-[120ms] ${
                        active
                          ? "border-2 border-berry bg-surface shadow-card lg:bg-pale"
                          : "border border-line bg-surface hover:bg-pale lg:bg-canvas"
                      }`}
                    >
                      {vehicle.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={vehicle.photo_url}
                          alt={name}
                          className="h-16 w-20 shrink-0 rounded-md bg-canvas object-cover lg:h-20 lg:w-24"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-16 w-20 shrink-0 items-center justify-center rounded-md bg-canvas text-berry lg:h-20 lg:w-24"
                        >
                          <Icon name="car" className="h-7 w-7" />
                        </span>
                      )}

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-gutter-xs">
                          <span className="truncate font-sans text-title-md text-ink">
                            {name}
                          </span>
                          <Icon
                            name={active ? "check-circle" : "circle"}
                            className={`h-[22px] w-[22px] shrink-0 lg:hidden ${
                              active ? "text-berry" : "text-ink-secondary"
                            }`}
                          />
                        </span>
                        <span className="block truncate font-sans text-body-md text-ink-variant">
                          {vehicle.make} {vehicle.model}
                          {vehicle.colour ? ` • ${vehicle.colour}` : ""}
                        </span>
                        <span
                          className={`block font-mono text-mono-md tabular-nums ${
                            active ? "text-berry lg:text-ink" : "text-ink"
                          }`}
                        >
                          {vehicle.plate}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {state.fieldErrors?.vehicle_id ? (
              <span className="font-sans text-label-sm text-error">
                {state.fieldErrors.vehicle_id}
              </span>
            ) : null}

            <Link
              href="/garage/new"
              className="flex items-center justify-center gap-gutter-sm rounded-xl bg-pale p-gutter-md font-sans text-label-lg text-berry transition-colors duration-[120ms] hover:bg-pale-high"
            >
              <Icon name="plus" className="h-5 w-5" strokeWidth={2} />
              <span>Add Another Vehicle</span>
            </Link>
          </div>
        ) : null}

        {/* Step 2 · Facility */}
        {step === 2 ? (
          <div className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:grid lg:grid-cols-2 lg:items-center lg:gap-gutter-md lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className={labelClass}>Parking facility or building</span>
                <span className="relative flex items-center">
                  <Icon
                    name="search"
                    className="pointer-events-none absolute left-3.5 h-5 w-5 text-ink-variant"
                  />
                  <input
                    type="text"
                    value={placeName}
                    onChange={(event) => {
                      const next = event.target.value;
                      setPlaceName(next);
                      // Typing a facility we know puts its pin on the map.
                      if (!coords && next.trim().length >= 3) {
                        const match = nearby.find((lot) =>
                          lot.name
                            .toLowerCase()
                            .includes(next.trim().toLowerCase()),
                        );
                        if (match) {
                          setCoords({ lat: match.lat, lng: match.lng });
                        }
                      }
                    }}
                    placeholder="Mid Valley Megamall"
                    className={`${inputClass} pl-11`}
                  />
                </span>
                {state.fieldErrors?.place_name ? (
                  <span className="font-sans text-label-sm text-error">
                    {state.fieldErrors.place_name}
                  </span>
                ) : null}
              </label>

              <button
                type="button"
                onClick={useCurrentLocation}
                disabled={locating}
                className="inline-flex min-h-11 items-center justify-center gap-gutter-sm rounded-lg bg-pale px-gutter-md py-2 font-sans text-label-lg text-berry transition-colors duration-[120ms] hover:bg-pale-high disabled:opacity-60 lg:min-h-12"
              >
                <Icon name="locate" className="h-[18px] w-[18px]" />
                <span>
                  {locating ? "Finding you…" : "Use Current Location"}
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <PickerMap
                value={coords}
                center={MAP_CENTER}
                label={nearbyMatch?.lot.name ?? placeName}
                onChange={(next) => {
                  setCoords(next);
                  setStepError(null);
                }}
                className="h-48 w-full rounded-lg border border-line bg-canvas lg:h-56"
              />

              <div className="flex flex-wrap items-center gap-1.5 px-1">
                {coords ? (
                  <span className="font-mono text-[11px] tabular-nums text-ink-variant">
                    {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                  </span>
                ) : (
                  <span className="font-sans text-label-sm text-ink-secondary">
                    No pin yet — tap the map or use your location.
                  </span>
                )}
                {nearbyMatch ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPlaceName(nearbyMatch.lot.name);
                      setCoords({
                        lat: nearbyMatch.lot.lat,
                        lng: nearbyMatch.lot.lng,
                      });
                    }}
                    className="ml-auto inline-flex min-h-8 items-center gap-1 rounded-full bg-pale px-3 font-sans text-label-sm text-berry transition-colors duration-[120ms] hover:bg-pale-high"
                  >
                    <Icon name="pin" className="h-3.5 w-3.5" strokeWidth={2} />
                    {nearbyMatch.lot.name} ·{" "}
                    {formatDistance(nearbyMatch.distance)}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* Step 3 · Spot details */}
        {step === 3 ? (
          <div className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
            <div className="grid grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className={labelClass}>Floor / Level</span>
                <input
                  type="text"
                  value={floor}
                  onChange={(event) => setFloor(event.target.value)}
                  placeholder="P3"
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className={labelClass}>Parking Zone</span>
                <input
                  type="text"
                  value={zone}
                  onChange={(event) => setZone(event.target.value)}
                  placeholder="Pink"
                  className={inputClass}
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className={labelClass}>Parking Bay Number</span>
              <input
                type="text"
                value={bay}
                onChange={(event) => setBay(event.target.value)}
                placeholder="A-125"
                className={`${inputClass} font-mono text-mono-md uppercase`}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className={labelClass}>Additional Notes</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder="Near North Lift pillar"
                className={`${inputClass} resize-none lg:hidden`}
              />
              <input
                type="text"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Near North Lift pillar"
                className={`${inputClass} hidden lg:block`}
              />
            </label>
          </div>
        ) : null}

        {/* Step 4 · Photo */}
        {step === 4 ? (
          <div className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:grid lg:grid-cols-2 lg:items-center lg:gap-gutter-md lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
            <div className="relative h-44 overflow-hidden rounded-lg bg-canvas lg:h-48">
              {photoPreview ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Parking bay preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Remove photo"
                    className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface text-error shadow-card"
                  >
                    <Icon name="trash" className="h-[18px] w-[18px]" />
                  </button>
                </>
              ) : (
                <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-ink-variant">
                  <Icon name="camera" className="h-8 w-8 text-berry" />
                  <span className="font-sans text-label-sm">No photo yet</span>
                </span>
              )}
            </div>

            <input
              ref={fileInput}
              type="file"
              name="photo"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={onPhotoChange}
            />

            {/* Mobile buttons */}
            <div className="grid grid-cols-2 gap-gutter-sm lg:hidden">
              <button
                type="button"
                onClick={() => openPhotoPicker(true)}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-pale px-3 font-sans text-label-lg text-berry"
              >
                <Icon name="camera" className="h-[18px] w-[18px]" />
                <span>Camera</span>
              </button>
              <button
                type="button"
                onClick={() => openPhotoPicker(false)}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-canvas px-3 font-sans text-label-lg text-ink"
              >
                <Icon name="upload" className="h-[18px] w-[18px]" />
                <span>Upload</span>
              </button>
            </div>

            {/* Desktop buttons */}
            <div className="hidden flex-col gap-gutter-sm lg:flex">
              <button
                type="button"
                onClick={() => openPhotoPicker(true)}
                className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-pale px-gutter-lg font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
              >
                <Icon name="camera" className="h-5 w-5" />
                <span>Capture Photo</span>
              </button>
              <button
                type="button"
                onClick={() => openPhotoPicker(false)}
                className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-canvas px-gutter-lg font-sans text-label-lg text-ink transition-colors hover:bg-pale"
              >
                <Icon name="upload" className="h-5 w-5" />
                <span>Upload Photo</span>
              </button>
              {photoName ? (
                <span className="truncate text-center font-sans text-label-sm text-ink-variant">
                  {photoName}
                </span>
              ) : null}
            </div>

            {state.fieldErrors?.photo ? (
              <span className="font-sans text-label-sm text-error lg:col-span-2">
                {state.fieldErrors.photo}
              </span>
            ) : null}
          </div>
        ) : null}

        {stepError ? (
          <p role="alert" className="font-sans text-label-sm text-error">
            {stepError}
          </p>
        ) : null}
      </section>

      {/* -------------------------------- Mobile CTA -------------------------------- */}
      <footer className="pt-gutter-sm lg:hidden">
        <button
          type={step === 4 ? "submit" : "button"}
          onClick={step === 4 ? undefined : onNext}
          disabled={pending}
          className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3.5 font-sans text-label-lg text-white shadow-card hover:opacity-95 disabled:opacity-60"
        >
          <span>{submitLabel}</span>
          <Icon name="arrow-right" className="h-5 w-5" />
        </button>
      </footer>

      {/* -------------------------------- Desktop CTA -------------------------------- */}
      <footer className="hidden items-center justify-between gap-gutter-md lg:flex">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-pale px-gutter-lg font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
        >
          <Icon name="arrow-left" className="h-5 w-5" />
          <span>Back</span>
        </button>

        <button
          type={step === 4 ? "submit" : "button"}
          onClick={step === 4 ? undefined : onNext}
          disabled={pending}
          className="press inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-berry px-gutter-xl font-sans text-label-lg text-white shadow-card hover:opacity-95 disabled:opacity-60"
        >
          <span>{submitLabel}</span>
          <Icon name="arrow-right" className="h-5 w-5" />
        </button>
      </footer>
    </form>
  );
}
