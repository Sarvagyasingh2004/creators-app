export type CallKind = "video" | "voice";

export type CallRequest = {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  history: string;
  fanSince: string;
  kind: CallKind;
  minutes: number;
  price: number;
  respondIn: string;
  /** ISO date, e.g. 2026-10-08 */
  date: string;
  start: number;
  otherRequests: number;
  quote: string;
  message: string;
};

export type UpcomingCall = {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  kind: CallKind;
  minutes: number;
  price: number;
  date: string;
  start: number;
};

/** Where the next call is in its life: hours away, joinable, or running. */
export type CallPhase = "upcoming" | "soon" | "live";

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export type Day = (typeof DAYS)[number];

/** Minutes from midnight. */
export type TimeBlock = { start: number; end: number };
export type DayHours = { enabled: boolean; blocks: TimeBlock[] };
export type WeeklyHours = Record<Day, DayHours>;

export type UnavailableRange = { id: string; from: string; to: string; note: string };

export type BookingRules = { breakBetween: string; notice: string; horizon: string };

export type Availability = {
  timezone: string;
  hours: WeeklyHours;
  unavailable: UnavailableRange[];
  rules: BookingRules;
};

export type Pricing = { video: number; voice: number };

export type User = {
  firstName: string;
  lastName: string;
  username: string;
  /** Email address or phone number used to sign in. */
  contact: string;
  photo?: string;
  isNew?: boolean;
};
