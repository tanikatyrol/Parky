const TIME_ZONE = "Asia/Kuala_Lumpur";
const LOCALE = "en-MY";

function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function timeOf(date: Date) {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/** "Today" · "Yesterday" · "Dec 26" · "Dec 26, 2025" */
export function formatDay(iso: string | null | undefined) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();
  const yesterday = new Date(today.getTime() - 86_400_000);

  if (dayKey(date) === dayKey(today)) return "Today";
  if (dayKey(date) === dayKey(yesterday)) return "Yesterday";

  const sameYear =
    new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric" }).format(date) ===
    new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric" }).format(today);

  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TIME_ZONE,
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);
}

/** "Today, 2:15 PM" · "Dec 26, 9:40 AM" */
export function formatDayAndTime(iso: string | null | undefined) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${formatDay(iso)}, ${timeOf(date)}`;
}

/** Minutes elapsed, for "3h 20m" style durations. */
export function formatDuration(fromIso: string, toIso?: string | null) {
  const from = new Date(fromIso).getTime();
  const to = toIso ? new Date(toIso).getTime() : Date.now();
  if (Number.isNaN(from) || Number.isNaN(to) || to <= from) return "";

  const minutes = Math.floor((to - from) / 60_000);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours <= 0) return `${minutes}m`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h ${rest}m`;
}

/** "Alex Tan" → "Alex"; falls back to the email local-part, then "there". */
export function firstNameOf(fullName?: string | null, email?: string | null) {
  const source = fullName?.trim() || email?.split("@")[0]?.replace(/[._-]+/g, " ") || "";
  const first = source.split(/\s+/)[0] ?? "";
  if (!first) return "there";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export function initialsOf(fullName?: string | null, email?: string | null) {
  const source = fullName?.trim() || email?.split("@")[0]?.replace(/[._-]+/g, " ") || "P";
  const parts = source.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "P";
}
