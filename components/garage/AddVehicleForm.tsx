"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import {
  createVehicle,
  updateVehicle,
  type VehicleFormState,
} from "@/lib/actions/vehicles";
import { SuggestionField } from "@/components/ui/SuggestionField";
import {
  BRAND_NAMES,
  findBrand,
  modelsForBrand,
} from "@/lib/data/car-catalogue";
import type { Vehicle } from "@/lib/types";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { colourText } from "@/lib/i18n/labels";
import type { TranslationKey } from "@/lib/i18n/strings";

// `name` stays the value PARKY stores; the visible label is translated.
const COLOURS = [
  { name: "White", hex: "#FFFFFF", ring: true },
  { name: "Black", hex: "#29252B", ring: false },
  { name: "Silver", hex: "#C7C4C9", ring: false },
  { name: "Grey", hex: "#85818A", ring: false },
  { name: "Red", hex: "#BA1A1A", ring: false },
  { name: "Blue", hex: "#2F6BEA", ring: false },
  { name: "Pink", hex: "#F45B91", ring: false },
  { name: "Other", hex: "#FFB45C", ring: false },
];

const VEHICLE_TYPES: { value: string; labelKey: TranslationKey }[] = [
  { value: "car", labelKey: "vehicleType.car" },
  { value: "suv", labelKey: "vehicleType.suv" },
  { value: "van", labelKey: "vehicleType.van" },
  { value: "motorcycle", labelKey: "vehicleType.motorcycle" },
  { value: "ev", labelKey: "vehicleType.ev" },
  { value: "other", labelKey: "vehicleType.other" },
];

const inputClass =
  "w-full min-h-12 rounded-md border border-line bg-surface px-gutter-md py-3 font-sans text-body-md text-ink placeholder:text-ink-variant focus:border-berry focus:outline-none";
const labelClass = "font-sans text-label-lg text-ink";
const errorClass = "font-sans text-label-sm text-error";

const initialState: VehicleFormState = {};

export function AddVehicleForm({ vehicle }: { vehicle?: Vehicle }) {
  const { t } = useLanguage();
  const editing = Boolean(vehicle);
  const [state, formAction, pending] = useActionState(
    vehicle ? updateVehicle.bind(null, vehicle.id) : createVehicle,
    initialState,
  );
  const [make, setMake] = useState(vehicle?.make ?? "");
  const [model, setModel] = useState(vehicle?.model ?? "");
  const [colour, setColour] = useState<string | null>(vehicle?.colour ?? null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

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

  const photoField = (
    <div className="flex flex-col items-center gap-gutter-sm rounded-xl border-2 border-dashed border-line bg-surface p-gutter-md text-center shadow-card lg:items-center lg:gap-gutter-md lg:p-gutter-lg">
      {photoPreview || vehicle?.photo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoPreview ?? (vehicle?.photo_url as string)}
          alt={
            photoPreview
              ? t("vehicleForm.photoSelectedAlt")
              : t("vehicleForm.photoCurrentAlt")
          }
          className="h-32 w-full rounded-lg object-cover lg:h-40"
        />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-pale text-berry lg:h-16 lg:w-16"
        >
          <Icon name="camera" className="h-[26px] w-[26px] lg:h-7 lg:w-7" />
        </span>
      )}

      <div className="flex flex-col gap-0.5 lg:gap-1">
        <span className="font-sans text-title-md text-ink">
          {photoName
            ? t("vehicleForm.lookingGood")
            : vehicle?.photo_url
              ? t("vehicleForm.photoTitle")
              : t("vehicleForm.addPhoto")}
        </span>
        <span className="font-sans text-body-md text-ink-variant">
          {photoName
            ? photoName
            : vehicle?.photo_url
              ? t("vehicleForm.replacePhoto")
              : t("vehicleForm.photoHint")}
        </span>
      </div>

      <input
        ref={fileInput}
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={onPhotoChange}
      />

      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-pale px-gutter-md py-2 font-sans text-label-sm text-berry transition-colors duration-[120ms] hover:bg-pale-high lg:min-h-11"
      >
        <Icon name="upload" className="h-4 w-4" />
        <span>
          {photoName || vehicle?.photo_url
            ? t("vehicleForm.changePhoto")
            : t("vehicleForm.uploadPhoto")}
        </span>
      </button>

      {state.fieldErrors?.photo ? (
        <span className={errorClass}>{state.fieldErrors.photo}</span>
      ) : null}
    </div>
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-gutter-md lg:grid lg:grid-cols-3 lg:items-start lg:gap-gutter-lg"
    >
      {/* Left column: photo + PARKY tip (desktop) */}
      <div className="flex flex-col gap-gutter-md">
        {photoField}

        <div className="hidden items-center gap-gutter-sm rounded-xl bg-pale p-gutter-md lg:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot-hero.png"
            alt=""
            width={1024}
            height={1024}
            className="h-14 w-14 shrink-0 rounded-lg bg-surface object-cover"
          />
          <p className="font-sans text-body-md text-ink">
            {t("vehicleForm.tip")}
          </p>
        </div>
      </div>

      {/* Fields card */}
      <div className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:col-span-2 lg:p-gutter-lg">
        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-error/30 bg-canvas px-3 py-2 font-sans text-body-md text-error"
          >
            {state.error}
          </p>
        ) : null}

        <label className="flex flex-col gap-gutter-xs">
          <span className={labelClass}>{t("vehicleForm.nickname")}</span>
          <input
            type="text"
            name="nickname"
            placeholder={t("vehicleForm.nicknamePlaceholder")}
            autoComplete="off"
            defaultValue={vehicle?.nickname ?? ""}
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
          <SuggestionField
            name="make"
            label={t("vehicleForm.make")}
            value={make}
            onChange={setMake}
            options={BRAND_NAMES}
            placeholder={t("vehicleForm.makePlaceholder")}
            required
            error={state.fieldErrors?.make}
            inputClassName={inputClass}
            labelClassName={labelClass}
          />

          <SuggestionField
            name="model"
            label={t("vehicleForm.model")}
            value={model}
            onChange={setModel}
            options={modelsForBrand(make)}
            placeholder={
              findBrand(make)
                ? t("vehicleForm.modelPick")
                : t("vehicleForm.modelPlaceholder")
            }
            required
            error={state.fieldErrors?.model}
            inputClassName={inputClass}
            labelClassName={labelClass}
            emptyHint={t("vehicleForm.modelEmptyHint")}
          />
        </div>

        <div className="grid grid-cols-1 gap-gutter-md lg:grid-cols-2">
          <label className="flex flex-col gap-gutter-xs">
            <span className={labelClass}>{t("vehicleForm.plate")}</span>
            <input
              type="text"
              name="plate"
              placeholder="ABC 1234"
              required
              autoCapitalize="characters"
              defaultValue={vehicle?.plate ?? ""}
              aria-invalid={state.fieldErrors?.plate ? true : undefined}
              className={`${inputClass} font-mono text-mono-md uppercase`}
            />
            {state.fieldErrors?.plate ? (
              <span className={errorClass}>{state.fieldErrors.plate}</span>
            ) : null}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className={labelClass}>{t("vehicleForm.type")}</span>
            <select
              name="vehicle_type"
              defaultValue={vehicle?.vehicle_type ?? "car"}
              className={inputClass}
            >
              {VEHICLE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {t(type.labelKey)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="flex flex-col gap-gutter-sm">
          <legend className="flex w-full items-center justify-between">
            <span className={labelClass}>{t("vehicleForm.colour")}</span>
            <span className="font-sans text-label-sm text-berry">
              {colour
                ? colourText(t, colour)
                : editing
                  ? t("vehicleForm.unchanged")
                  : t("vehicleForm.optional")}
            </span>
          </legend>

          <div className="grid grid-cols-4 gap-gutter-sm">
            {COLOURS.map((option) => {
              const selected = colour === option.name;
              return (
                <label
                  key={option.name}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-md p-2 transition-colors duration-[120ms] lg:p-2.5 ${
                    selected
                      ? "border-2 border-berry bg-pale"
                      : "border border-line hover:bg-canvas"
                  }`}
                >
                  <input
                    type="radio"
                    name="colour"
                    value={option.name}
                    checked={selected}
                    onChange={() => setColour(option.name)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`h-7 w-7 rounded-full ${option.ring ? "border border-line" : ""}`}
                    style={{ backgroundColor: option.hex }}
                  />
                  <span
                    className={`font-sans text-label-sm ${selected ? "text-berry" : "text-ink"}`}
                  >
                    {colourText(t, option.name)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Desktop actions */}
        <div className="hidden items-center justify-end gap-gutter-sm pt-gutter-sm lg:flex">
          <Link
            href={vehicle ? `/garage/${vehicle.id}` : "/garage"}
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-pale px-gutter-lg py-3 font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
          >
            {t("vehicleForm.cancel")}
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="press inline-flex min-h-12 items-center justify-center rounded-lg bg-berry px-gutter-xl py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95 disabled:opacity-60"
          >
            {pending
              ? t("vehicleForm.saving")
              : editing
                ? t("vehicleForm.saveChanges")
                : t("vehicleForm.save")}
          </button>
        </div>
      </div>

      {/* Mobile submit */}
      <button
        type="submit"
        disabled={pending}
        className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3.5 font-sans text-label-lg text-white shadow-card hover:opacity-95 disabled:opacity-60 lg:hidden"
      >
        {pending
          ? t("vehicleForm.saving")
          : editing
            ? t("vehicleForm.saveChanges")
            : t("vehicleForm.save")}
      </button>
    </form>
  );
}
