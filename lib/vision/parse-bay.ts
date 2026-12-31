/**
 * Turns the raw text Tesseract reads off a bay photo into parking fields.
 *
 * Deliberately conservative: a wrong "P2" silently filled in is worse than an
 * empty field the driver can tap. Every rule below needs a recognisable shape —
 * a floor token (P3, B1, LG), a bay code (A-125, B12, 117), or an explicit
 * "ZONE …" label.
 */

export type BayRead = {
  floor?: string;
  zone?: string;
  bay?: string;
  /** What OCR saw, so the UI can show it when nothing matched. */
  text: string;
};

const FLOOR_RE = /^(?:P|B|L|LV|LEVEL|ARAS)\s?-?\d{1,2}[A-Z]?$/;
const FLOOR_WORD_RE = /^(?:BASEMENT|GROUND|LOWER GROUND|UPPER GROUND|LG|UG|G)$/;
const BAY_RE = /^[A-Z]{1,2}\s?-?\s?\d{1,4}[A-Z]?$/;
const BAY_PLAIN_RE = /^\d{2,4}[A-Z]?$/;
const ZONE_LABEL_RE =
  /^(?:ZONE|ZON|ZA|ZONE NO\.?)\s*[:\-]?\s*([A-Z0-9]{1,10})$/;
const COLOUR_ZONES = new Set([
  "PINK",
  "BLUE",
  "GREEN",
  "RED",
  "YELLOW",
  "PURPLE",
  "ORANGE",
  "WHITE",
  "GREY",
  "GRAY",
  "BROWN",
  "TEAL",
  "VIOLET",
  "MAGENTA",
  "LIME",
  "GOLD",
  "SILVER",
]);

const NOISE = new Set([
  "NO",
  "PARKING",
  "BAY",
  "ZONE",
  "ZON",
  "LEVEL",
  "FLOOR",
  "ARAS",
  "LOT",
  "CAR",
  "PARK",
  "NUMBER",
  "P",
]);

/** OCR likes to read O/0 and I/1 interchangeably; only for digits-heavy tokens. */
function normaliseLine(line: string) {
  return line
    .replace(/[|¦]/g, "I")
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function cleanCode(value: string) {
  return value.replace(/\s+/g, "").toUpperCase();
}

function isFloor(token: string) {
  return FLOOR_RE.test(token) || FLOOR_WORD_RE.test(token);
}

export function parseBayText(raw: string): BayRead {
  const text = (raw ?? "").trim();
  if (!text) return { text: "" };

  const lines = text
    .split(/\r?\n/)
    .map(normaliseLine)
    .filter((line) => line.length > 0 && line.length <= 40);

  let floor: string | undefined;
  let zone: string | undefined;
  let bay: string | undefined;

  // Pass 1: explicit labels win ("ZONE PINK", "BAY A-125", "LEVEL P3").
  for (const line of lines) {
    const zoneMatch = line.match(ZONE_LABEL_RE);
    if (zoneMatch && !zone) {
      const candidate = cleanCode(zoneMatch[1]);
      if (candidate.length <= 10 && !/^\d+$/.test(candidate)) zone = candidate;
      continue;
    }

    const bayLabel = line.match(
      /^(?:BAY|LOT|BAY NO\.?|LOT NO\.?)\s*[:\-]?\s*([A-Z0-9\- ]{1,10})$/,
    );
    if (bayLabel && !bay) {
      const candidate = cleanCode(bayLabel[1]);
      if (BAY_RE.test(candidate) || BAY_PLAIN_RE.test(candidate))
        bay = candidate;
      continue;
    }

    const floorLabel = line.match(
      /^(?:LEVEL|LEVEL NO\.?|FLOOR|ARAS)\s*[:\-]?\s*([A-Z0-9]{1,4})$/,
    );
    if (floorLabel && !floor) {
      const candidate = cleanCode(floorLabel[1]);
      if (/^\d{1,2}$/.test(candidate)) floor = `L${candidate}`;
      else if (/^[A-Z]{1,2}\d{0,2}$/.test(candidate)) floor = candidate;
      continue;
    }
  }

  // Pass 2: bare tokens. Order matters — a floor-looking token is never a bay.
  for (const line of lines) {
    if (line.split(" ").length > 3) continue;
    const exact = cleanCode(line);
    if (NOISE.has(exact)) continue;

    if (!floor && isFloor(exact)) {
      floor = exact.replace(/^(?:LEVEL|ARAS)/, "").replace(/^L(?=\d)/, "P");
      continue;
    }

    if (!zone && (COLOUR_ZONES.has(exact) || /^[A-Z]$/.test(exact))) {
      zone = exact;
      continue;
    }

    if (!bay && BAY_RE.test(exact) && !isFloor(exact)) {
      bay = exact;
      continue;
    }
  }

  // Pass 3: a lone number early in the text is usually the bay number.
  if (!bay) {
    for (const line of lines) {
      const exact = cleanCode(line);
      if (BAY_PLAIN_RE.test(exact) && !isFloor(exact)) {
        bay = exact;
        break;
      }
    }
  }

  return { floor, zone, bay, text };
}

/** True when OCR gave us at least one usable field. */
export function hasAnyField(read: BayRead) {
  return Boolean(read.floor || read.zone || read.bay);
}
