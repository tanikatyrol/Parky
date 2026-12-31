import type { TranslationKey, Translator } from "./strings";

/**
 * Vehicle types and colours are stored in English in the database (they are
 * data, not copy) but shown in the driver's language. Unknown values fall
 * through unchanged, so a free-typed colour still reads sensibly.
 */
const TYPE_KEYS: Record<string, TranslationKey> = {
  car: "vehicleType.car",
  suv: "vehicleType.suv",
  van: "vehicleType.van",
  mpv: "vehicleType.van",
  motorcycle: "vehicleType.motorcycle",
  motorbike: "vehicleType.motorcycle",
  ev: "vehicleType.ev",
  other: "vehicleType.other",
};

const COLOUR_KEYS: Record<string, TranslationKey> = {
  white: "colour.white",
  black: "colour.black",
  silver: "colour.silver",
  grey: "colour.grey",
  gray: "colour.grey",
  red: "colour.red",
  blue: "colour.blue",
  pink: "colour.pink",
  other: "colour.other",
};

export function vehicleTypeText(
  t: Translator,
  value: string | null | undefined,
) {
  if (!value) return "";
  const key = TYPE_KEYS[value.trim().toLowerCase()];
  return key ? t(key) : value;
}

export function colourText(t: Translator, value: string | null | undefined) {
  if (!value) return "";
  const key = COLOUR_KEYS[value.trim().toLowerCase()];
  return key ? t(key) : value;
}

const FEATURE_KEYS: Record<
  string,
  { label: TranslationKey; short: TranslationKey }
> = {
  Covered: {
    label: "nearby.feature.covered",
    short: "nearby.feature.coveredShort",
  },
  "Open air": {
    label: "nearby.feature.openAir",
    short: "nearby.feature.openShort",
  },
  "EV Charging": {
    label: "nearby.feature.ev",
    short: "nearby.feature.evShort",
  },
  "24 Hours": {
    label: "nearby.feature.allDay",
    short: "nearby.feature.allDayShort",
  },
};

const PLACE_TYPE_KEYS: Record<string, TranslationKey> = {
  mall: "nearby.type.mall",
  park: "nearby.type.park",
  mosque: "nearby.type.mosque",
  street: "nearby.type.street",
  office: "nearby.type.office",
};

export function featureText(
  t: Translator,
  feature: { label: string; short: string },
  variant: "short" | "long",
) {
  const keys = FEATURE_KEYS[feature.label];
  if (!keys) return variant === "short" ? feature.short : feature.label;
  return variant === "short" ? t(keys.short) : t(keys.label);
}

export function placeTypeText(t: Translator, type: string | null | undefined) {
  if (!type) return "";
  const key = PLACE_TYPE_KEYS[type];
  return key ? t(key) : type;
}

/** "1,200 bays" in the driver's language, always with an en-MY number. */
export function bayCountText(t: Translator, bays: number) {
  return t(bays === 1 ? "nearby.bayOne" : "nearby.bayMany", {
    n: bays.toLocaleString("en-MY"),
  });
}
