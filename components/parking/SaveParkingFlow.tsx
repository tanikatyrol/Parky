"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { BayScanner } from "@/components/parking/BayScanner";
import { PickerMap } from "@/components/parking/PickerMap";
import { saveParkingSpot, type ParkingFormState } from "@/lib/actions/parking";
import { scanBayPhoto, type BayScan } from "@/lib/actions/vision";
import {
  distanceMeters,
  formatDistance,
  type NearbyLot,
} from "@/lib/data/nearby";
import { MAP_CENTER } from "@/lib/map/tiles";
import type { TranslationKey } from "@/lib/i18n/strings";
import type { Vehicle } from "@/lib/types";

const STEPS: {
  n: number;
  shortKey: TranslationKey;
  titleKey: TranslationKey;
  copyKey?: TranslationKey;
  copyMobileKey?: TranslationKey;
  copyDesktopKey?: TranslationKey;
}[] = [
  {
    n: 1,
    shortKey: "save.step1Short",
    titleKey: "save.step1Title",
    copyKey: "save.step1Copy",
  },
  {
    n: 2,
    shortKey: "save.step2Short",
    titleKey: "save.step2Title",
    copyMobileKey: "save.step2CopyMobile",
    copyDesktopKey: "save.step2CopyDesktop",
  },
  {
    n: 3,
    shortKey: "save.step3Short",
    titleKey: "save.step3Title",
    copyMobileKey: "save.step3CopyMobile",
    copyDesktopKey: "save.step3CopyDesktop",
  },
  {
    n: 4,
    shortKey: "save.step4Short",
    titleKey: "save.step4Title",
    copyMobileKey: "save.step4CopyMobile",
    copyDesktopKey: "save.step4CopyDesktop",
  },
];

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult:
    | ((event: { results?: { 0?: { 0?: { transcript?: string } } } }) => void)
    | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const inputClass =
  "w-full min-h-12 rounded-md border border-line bg-surface px-gutter-md py-3 font-sans text-body-md text-ink placeholder:text-ink-variant focus:border-berry focus:outline-none";
const labelClass = "font-sans text-label-lg text-ink";

const initialState: ParkingFormState = {};

export type LastSpot = {
  place: string;
  floor: string | null;
  zone: string | null;
  bay: string | null;
  photoUrl: string | null;
};

export function SaveParkingFlow({
  vehicles,
  initialPlace,
  nearby = [],
  lastSpots = [],
}: {
  vehicles: Vehicle[];
  initialPlace?: string;
  nearby?: NearbyLot[];
  /** What this driver last saved at each car park — PARKY remembers habits. */
  lastSpots?: LastSpot[];
}) {
  const router = useRouter();
  const { t } = useLanguage();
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
  const [fee, setFee] = useState("");
  const [voiceReady, setVoiceReady] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  /** Where the picker map opens — the driver's own area once we know it. */
  const [mapCenter, setMapCenter] = useState(MAP_CENTER);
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

  useEffect(() => {
    const speechWindow = window as unknown as SpeechWindow;
    setVoiceReady(
      Boolean(
        speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition,
      ),
    );
  }, []);

  // If the driver has already allowed location, open the map where they are.
  // We never prompt here and never drop a pin for them — it is their call.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const permission = await navigator.permissions?.query({
          name: "geolocation",
        });
        if (permission?.state !== "granted") return;
        navigator.geolocation.getCurrentPosition(
          (result) => {
            if (!alive) return;
            setMapCenter({
              lat: result.coords.latitude,
              lng: result.coords.longitude,
            });
          },
          () => {},
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 600_000 },
        );
      } catch {
        // Older browsers without the Permissions API keep the default view.
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scan, setScan] = useState<BayScan | null>(null);
  const [savedToPhone, setSavedToPhone] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  /** Values the last scan wrote, so a retake can replace them safely. */
  const autoValues = useRef<{ floor?: string; zone?: string; bay?: string }>(
    {},
  );

  const current = STEPS[step - 1];
  const vehicle = vehicles.find((item) => item.id === vehicleId) ?? null;

  // "Same as last time" — real history for this exact car park, not a guess.
  const remembered =
    lastSpots.find(
      (spot) =>
        spot.place.trim().toLowerCase() === placeName.trim().toLowerCase(),
    ) ?? null;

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
  // The operator's own tariff makes a good first guess at what was paid.
  const rateAmount = (() => {
    const rate = nearbyMatch?.lot.rate;
    if (!rate) return null;
    const match = rate.match(/RM\s*(\d+(?:\.\d{1,2})?)/i);
    return match ? Number(match[1]).toFixed(2) : null;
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
      setStepError(t("save.chooseCar"));
      return;
    }
    if (step === 2) {
      if (!placeName.trim() && coords) {
        setPlaceName(t("save.droppedPin"));
        goTo(step + 1);
        return;
      }
      if (!placeName.trim()) {
        setStepError(t("save.needPlace"));
        return;
      }
    }
    goTo(step + 1);
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStepError(t("save.locationBlocked"));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setPlaceName((name) => name.trim() || t("save.myLocation"));
        setLocating(false);
        setStepError(null);
      },
      () => {
        setLocating(false);
        setStepError(t("save.locationFailed"));
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  /** Notes are easier said than typed, especially holding a bag in a lift lobby. */
  const dictateNote = () => {
    const speechWindow = window as unknown as SpeechWindow;
    const Recognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) return;

    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }

    const instance = new Recognition();
    instance.lang = "en-MY";
    instance.interimResults = false;
    instance.maxAlternatives = 1;
    instance.onresult = (event) => {
      const said = event.results?.[0]?.[0]?.transcript?.trim();
      if (said) {
        setNote((value) => (value.trim() ? `${value.trim()} ${said}` : said));
      }
    };
    instance.onend = () => setListening(false);
    instance.onerror = () => setListening(false);
    recognition.current = instance;
    setListening(true);
    try {
      instance.start();
    } catch {
      setListening(false);
    }
  };

  const openPhotoPicker = (capture: boolean) => {
    const input = fileInput.current;
    if (!input) return;
    if (capture) input.setAttribute("capture", "environment");
    else input.removeAttribute("capture");
    input.click();
  };

  /** Reads the sign, then hands the fields to the form. Never blocks the flow. */
  const readPhoto = async (file: File) => {
    // A new photo makes the previous one's guesses stale — clear only those,
    // never anything the driver typed themselves.
    const previous = autoValues.current;
    setFloor((value) => (value === previous.floor ? "" : value));
    setZone((value) => (value === previous.zone ? "" : value));
    setBay((value) => (value === previous.bay ? "" : value));
    autoValues.current = {};

    setScanning(true);
    setScan(null);
    setSavedToPhone(false);
    try {
      const payload = new FormData();
      payload.append("photo", file);
      const result = await scanBayPhoto(payload);
      setScan(result);

      if (result.floor) {
        setFloor((value) => value || result.floor!);
        autoValues.current.floor = result.floor;
      }
      if (result.zone) {
        setZone((value) => value || result.zone!);
        autoValues.current.zone = result.zone;
      }
      if (result.bay) {
        setBay((value) => value || result.bay!);
        autoValues.current.bay = result.bay;
      }
    } catch {
      setScan({ status: "failed", reason: "unavailable" });
    } finally {
      setScanning(false);
    }
  };

  const onPhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setPhotoName(null);
      setPhotoPreview(null);
      setPhotoFile(null);
      setScan(null);
      return;
    }

    setPhotoName(file.name);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoFile(file);

    // Phones hand over 4–8 MB originals; shrink before uploading or reading so
    // the 5 MB storage rule and the OCR round trip both stay comfortable.
    let prepared = file;
    try {
      prepared = await shrinkPhoto(file);
    } catch {
      prepared = file;
    }
    setPhotoFile(prepared);

    if (prepared !== file && fileInput.current) {
      try {
        const transfer = new DataTransfer();
        transfer.items.add(prepared);
        fileInput.current.files = transfer.files;
      } catch {
        // Older browsers keep the original — the action still accepts it.
      }
    }

    void readPhoto(prepared);
  };

  /** Straight to the phone's gallery — share sheet on iOS, download elsewhere. */
  const savePhotoToPhone = async () => {
    const file = photoFile;
    if (!file) return;

    const share = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    if (share.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "My parking bay",
          text: "Saved with PARKY",
        });
        setSavedToPhone(true);
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `parky-bay-${new Date().toISOString().slice(0, 10)}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setSavedToPhone(true);
  };

  const rescanPhoto = () => {
    if (photoFile) void readPhoto(photoFile);
  };

  const clearPhoto = () => {
    if (fileInput.current) fileInput.current.value = "";
    setPhotoName(null);
    setPhotoPreview(null);
    setPhotoFile(null);
    setScan(null);
    setScanning(false);
    setSavedToPhone(false);
  };

  const submitLabel =
    step === 4
      ? pending
        ? t("save.saving")
        : t("save.saveSpot")
      : t("save.continue");

  return (
    <form action={formAction} className="flex flex-col gap-gutter-lg">
      {/* Hidden payload — every step's data travels with the submit */}
      <input type="hidden" name="vehicle_id" value={vehicleId ?? ""} />
      <input type="hidden" name="place_name" value={placeName} />
      <input type="hidden" name="floor_level" value={floor} />
      <input type="hidden" name="zone" value={zone} />
      <input type="hidden" name="bay_code" value={bay} />
      <input type="hidden" name="note" value={note} />
      <input type="hidden" name="fee" value={fee} />
      <input type="hidden" name="latitude" value={coords?.lat ?? ""} />
      <input type="hidden" name="longitude" value={coords?.lng ?? ""} />

      {/* Kept outside the steps so the photo survives moving between them. */}
      <input
        ref={fileInput}
        type="file"
        name="photo"
        accept="image/*"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={onPhotoChange}
      />

      {/* ------------------------------- Mobile header ------------------------------- */}
      <header className="flex flex-col gap-gutter-md lg:hidden">
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            aria-label={t("save.backAria")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </button>

          <span className="rounded-full bg-pale px-3 py-1 font-sans text-label-sm tabular-nums text-berry">
            {t("save.stepLabel", { n: step })}
          </span>

          <button
            type="button"
            onClick={() => router.push("/home")}
            aria-label={t("save.close")}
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
            {t("save.title")}
          </h1>
          <p className="font-sans text-body-lg text-ink-variant">
            {t("save.intro")}
          </p>
        </div>
        <span className="rounded-full bg-pale px-3.5 py-1.5 font-sans text-label-sm tabular-nums text-berry">
          {t("save.stepLabel", { n: step })}
        </span>
      </header>

      <div
        className="hidden grid-cols-4 gap-gutter-sm lg:grid"
        role="tablist"
        aria-label={t("save.tabsAria")}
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
                {t("save.step", { n: item.n })}
              </span>
              <span className="block font-sans text-title-md text-ink">
                {t(item.shortKey)}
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
            {t(current.titleKey)}
          </h2>
          <p className="font-sans text-body-md text-ink-variant">
            {current.copyMobileKey && current.copyDesktopKey ? (
              <>
                <span className="lg:hidden">{t(current.copyMobileKey)}</span>
                <span className="hidden lg:inline">
                  {t(current.copyDesktopKey)}
                </span>
              </>
            ) : current.copyKey ? (
              t(current.copyKey)
            ) : null}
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
                  {t("save.noVehicles")}
                </p>
                <Link
                  href="/garage/new"
                  className="inline-flex min-h-11 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg font-sans text-label-lg text-white"
                >
                  <Icon name="plus" className="h-5 w-5" strokeWidth={2} />
                  {t("save.addVehicle")}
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
              <span>{t("save.addAnother")}</span>
            </Link>
          </div>
        ) : null}

        {/* Step 2 · Facility */}
        {step === 2 ? (
          <div className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:grid lg:grid-cols-2 lg:items-center lg:gap-gutter-md lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className={labelClass}>{t("save.facilityLabel")}</span>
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
                    placeholder={t("save.facilityPlaceholder")}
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
                  {locating ? t("save.findingYou") : t("save.useLocation")}
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <PickerMap
                value={coords}
                center={mapCenter}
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
                    {t("save.noPin")}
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

        {/* Step 3 · Photo first, details second */}
        {step === 3 ? (
          <div className="flex flex-col gap-gutter-md">
            <BayScanner
              preview={photoPreview}
              scanning={scanning}
              scan={scan}
              onCapture={() => openPhotoPicker(true)}
              onUpload={() => openPhotoPicker(false)}
              onRetake={() => openPhotoPicker(true)}
              onRescan={rescanPhoto}
              onSaveToPhone={savePhotoToPhone}
              onClear={clearPhoto}
              canSaveToPhone={Boolean(photoFile)}
            />

            {savedToPhone ? (
              <p className="flex items-center gap-1.5 font-sans text-label-sm text-success-strong">
                <Icon name="check-circle" className="h-4 w-4" />
                {t("save.photoSaved")}
              </p>
            ) : null}

            {remembered &&
            !floor &&
            !zone &&
            !bay &&
            [remembered.floor, remembered.zone, remembered.bay].some(
              Boolean,
            ) ? (
              <button
                type="button"
                onClick={() => {
                  if (remembered.floor) setFloor(remembered.floor);
                  if (remembered.zone) setZone(remembered.zone);
                  if (remembered.bay) setBay(remembered.bay);
                }}
                className="flex items-center gap-gutter-sm rounded-xl bg-pale px-gutter-md py-3 text-left transition-colors hover:bg-pale-high"
              >
                <Icon
                  name="history"
                  className="h-5 w-5 shrink-0 text-berry"
                  strokeWidth={2}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-label-lg text-ink">
                    {t("save.lastTime")}
                  </span>
                  <span className="block truncate font-mono text-mono-md uppercase text-berry">
                    {[
                      remembered.floor ? `L${remembered.floor}` : null,
                      remembered.zone,
                      remembered.bay,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-berry px-3 py-1 font-sans text-label-sm text-white">
                  {t("save.useIt")}
                </span>
              </button>
            ) : null}

            <div className="flex flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-sans text-label-lg text-ink">
                  {t("save.spotDetails")}
                </span>
                {scan?.status === "found" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-pale px-2.5 py-0.5 font-sans text-label-sm text-berry">
                    <Icon name="sparkle" className="h-3.5 w-3.5" />
                    {t("save.autoFilled")}
                  </span>
                ) : (
                  <span className="font-sans text-label-sm text-ink-secondary">
                    {t("save.optional")}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className={labelClass}>{t("save.floorLabel")}</span>
                  <input
                    type="text"
                    value={floor}
                    onChange={(event) => setFloor(event.target.value)}
                    placeholder="P3"
                    className={`${inputClass} uppercase`}
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className={labelClass}>{t("save.zoneLabel")}</span>
                  <input
                    type="text"
                    value={zone}
                    onChange={(event) => setZone(event.target.value)}
                    placeholder={t("save.zoneLabel")}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className={labelClass}>{t("save.bayLabel")}</span>
                <input
                  type="text"
                  value={bay}
                  onChange={(event) => setBay(event.target.value)}
                  placeholder="A-125"
                  className={`${inputClass} font-mono text-mono-md uppercase`}
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="flex items-center justify-between gap-gutter-sm">
                  <span className={labelClass}>{t("save.notesLabel")}</span>
                  {voiceReady ? (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        dictateNote();
                      }}
                      aria-pressed={listening}
                      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 font-sans text-label-sm transition-colors duration-[120ms] ${
                        listening
                          ? "bg-berry text-white"
                          : "bg-pale text-berry hover:bg-pale-high"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          listening ? "bg-white" : "bg-berry"
                        }`}
                      />
                      {listening ? t("save.listening") : t("save.speakInstead")}
                    </button>
                  ) : null}
                </span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={2}
                  placeholder={t("save.notesPlaceholder")}
                  className={`${inputClass} resize-none`}
                />
                {listening ? (
                  <span
                    role="status"
                    className="font-sans text-label-sm text-berry"
                  >
                    {t("save.listeningHint")}
                  </span>
                ) : null}
              </label>
            </div>

            {state.fieldErrors?.photo ? (
              <span className="font-sans text-label-sm text-error">
                {state.fieldErrors.photo}
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Step 4 · Confirm */}
        {step === 4 ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="overflow-hidden rounded-xl bg-surface shadow-card">
              {photoPreview ? (
                <div className="relative h-40 bg-canvas sm:h-48">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt={t("scan.photoAlt")}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={savePhotoToPhone}
                    className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface/95 px-3 font-sans text-label-sm text-ink shadow-card"
                  >
                    <Icon name="smartphone" className="h-4 w-4" />
                    <span>{t("save.saveToPhone")}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => goTo(3)}
                  className="flex w-full items-center justify-center gap-1.5 bg-canvas py-gutter-md font-sans text-label-lg text-berry"
                >
                  <Icon name="camera" className="h-[18px] w-[18px]" />
                  <span>{t("save.takePhoto")}</span>
                </button>
              )}

              <dl className="divide-y divide-line">
                <ReviewRow
                  label={t("save.reviewVehicle")}
                  value={vehicle ? vehicleLabel(vehicle) : "—"}
                  hint={vehicle?.plate}
                />
                <ReviewRow
                  label={t("save.reviewWhere")}
                  value={placeName || "—"}
                />
                <ReviewRow label={t("home.floor")} value={floor || "—"} mono />
                <ReviewRow label={t("home.zone")} value={zone || "—"} />
                <ReviewRow label={t("home.bay")} value={bay || "—"} mono />
                <ReviewRow label={t("save.reviewNote")} value={note || "—"} />
              </dl>
            </div>

            <div className="flex flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card">
              <label className="flex flex-col gap-gutter-xs">
                <span className={labelClass}>
                  {t("save.feeLabel")}{" "}
                  <span className="font-sans text-label-sm text-ink-secondary">
                    {t("save.feeOptional")}
                  </span>
                </span>
                <span className="flex gap-gutter-sm">
                  <span className="relative flex-1">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-sans text-body-md text-ink-variant">
                      RM
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={fee}
                      onChange={(event) => setFee(event.target.value)}
                      placeholder="0.00"
                      className={`${inputClass} pl-11 font-mono tabular-nums`}
                    />
                  </span>
                  {rateAmount ? (
                    <button
                      type="button"
                      onClick={() => setFee(rateAmount)}
                      className="shrink-0 rounded-lg bg-pale px-3.5 font-sans text-label-sm text-berry transition-colors hover:bg-pale-high"
                    >
                      RM {rateAmount}
                    </button>
                  ) : null}
                </span>
                <span className="font-sans text-label-sm text-ink-secondary">
                  {rateAmount
                    ? t("save.feeRate", { rate: nearbyMatch?.lot.rate ?? "" })
                    : t("save.feeHint")}
                </span>
                {state.fieldErrors?.fee ? (
                  <span className="font-sans text-label-sm text-error">
                    {state.fieldErrors.fee}
                  </span>
                ) : null}
              </label>
            </div>

            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() => goTo(3)}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-pale px-4 font-sans text-label-lg text-berry transition-colors duration-[120ms] hover:bg-pale-high"
              >
                <Icon name="edit" className="h-[18px] w-[18px]" />
                <span>{t("save.editDetails")}</span>
              </button>
              {!photoPreview ? (
                <button
                  type="button"
                  onClick={() => goTo(3)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-canvas px-4 font-sans text-label-lg text-ink transition-colors duration-[120ms] hover:bg-pale"
                >
                  <Icon name="camera" className="h-[18px] w-[18px]" />
                  <span>{t("save.takePhoto")}</span>
                </button>
              ) : null}
            </div>

            <p className="font-sans text-label-sm text-ink-secondary">
              {t("save.keepsSpot")}
            </p>

            {state.fieldErrors?.photo ? (
              <span className="font-sans text-label-sm text-error">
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

function vehicleLabel(vehicle: Vehicle) {
  return vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`.trim();
}

function ReviewRow({
  label,
  value,
  hint,
  mono,
}: {
  label: string;
  value: string;
  hint?: string | null;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-gutter-md px-gutter-md py-3">
      <dt className="shrink-0 font-sans text-label-sm text-ink-variant">
        {label}
      </dt>
      <dd
        className={`min-w-0 text-right font-sans text-body-md text-ink ${
          mono ? "font-mono text-mono-md uppercase tabular-nums" : ""
        }`}
      >
        <span className="break-words">{value}</span>
        {hint ? (
          <span className="ml-1.5 font-mono text-[11px] uppercase text-ink-secondary">
            {hint}
          </span>
        ) : null}
      </dd>
    </div>
  );
}

/**
 * Phones hand over multi-megabyte originals — resize to something that reads
 * well at 1400px and uploads in a blink. Any failure keeps the original.
 */
async function shrinkPhoto(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  const maxEdge = 1400;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob || blob.size >= file.size) return file;

  const base = file.name.replace(/\.[^.]+$/, "") || "parking-bay";
  return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
}
