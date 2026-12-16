import { DAYS, type DayHours, type TimeBlock } from "./types";

/** The design is set on Monday 5 October 2026, so the demo is pinned to it. */
export const TODAY = "2026-10-05";

/** First date the unavailable-days calendar lets you pick (this week is locked). */
export const FIRST_OPEN_DATE = "2026-10-12";

const pad = (n: number) => String(n).padStart(2, "0");

export function formatTime(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour % 12 || 12}:${pad(minutes % 60)} ${hour < 12 ? "AM" : "PM"}`;
}

/** "3:00 – 6:00 PM", or "10:00 AM – 1:00 PM" when the halves differ. */
export function formatRange({ start, end }: TimeBlock) {
  const from = formatTime(start);
  const to = formatTime(end);
  const sameHalf = from.slice(-2) === to.slice(-2);
  return `${sameHalf ? from.slice(0, -3) : from} – ${to}`;
}

export function sameHours(a: DayHours, b: DayHours) {
  return (
    a.enabled === b.enabled &&
    a.blocks.length === b.blocks.length &&
    a.blocks.every((block, i) => block.start === b.blocks[i].start && block.end === b.blocks[i].end)
  );
}

/* Dates are handled as ISO strings and read in UTC, so the viewer's own
   timezone can never shift a day. */
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(utc(iso));

export const toIso = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
export const weekday = (iso: string) => part(iso, { weekday: "short" });
export const monthShort = (iso: string) => part(iso, { month: "short" });
export const dayOfMonth = (iso: string) => utc(iso).getUTCDate();
/** "Thu, Oct 8" */
export const formatDate = (iso: string) => `${weekday(iso)}, ${monthShort(iso)} ${dayOfMonth(iso)}`;
export const monthTitle = (year: number, month: number) =>
  part(toIso(year, month, 1), { month: "long", year: "numeric" });

export const daysBetween = (from: string, to: string) =>
  Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000) + 1;

/** "Oct 15–18", "Oct 30 – Nov 2" or "Oct 20". */
export function formatDateSpan(from: string, to: string) {
  const start = `${monthShort(from)} ${dayOfMonth(from)}`;
  if (from === to) return start;
  return monthShort(from) === monthShort(to)
    ? `${start}–${dayOfMonth(to)}`
    : `${start} – ${monthShort(to)} ${dayOfMonth(to)}`;
}

/** Weeks (Monday first) for a month; `null` marks padding cells. */
export function monthGrid(year: number, month: number) {
  const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let day = 1; day <= total; day++) cells.push(toIso(year, month, day));
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/** "Mon, Wed, Thu and Fri" */
export function listDays(days: readonly string[]) {
  const short = DAYS.filter((d) => days.includes(d)).map((d) => d.slice(0, 3));
  return short.length < 2 ? short.join("") : `${short.slice(0, -1).join(", ")} and ${short.at(-1)}`;
}

export const formatPrice = (rupees: number) => `₹${rupees.toLocaleString("en-IN")}`;
