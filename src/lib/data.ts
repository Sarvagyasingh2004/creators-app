import type {
  Availability,
  BookingRules,
  CallRequest,
  Pricing,
  UpcomingCall,
  User,
  WeeklyHours,
} from "./types";

const at = (hour: number, minute = 0) => hour * 60 + minute;

export const AANYA: User = {
  firstName: "Aanya",
  lastName: "Kapoor",
  username: "aanya",
  contact: "aanya@example.com",
};

/** Account block at the bottom of the sidebar, as drawn in the design. */
export const ACCOUNT = { name: "Karina Dang", email: "karinadang.design@gmail.com", initials: "KD" };

export const BOOKING_LINK = "creator.link/aisha";

export const REQUESTS: CallRequest[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    avatar: "/avatars/priya.png",
    history: "First-time booking",
    fanSince: "Aug 2026",
    kind: "video",
    minutes: 30,
    price: 1500,
    respondIn: "22h",
    date: "2026-10-08",
    start: at(16),
    otherRequests: 1,
    quote: "Excited to chat about my wellness routine — first time booking!",
    message:
      "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    avatar: "/avatars/rohan.png",
    history: "Booked 2 calls before",
    fanSince: "Mar 2026",
    kind: "voice",
    minutes: 15,
    price: 800,
    respondIn: "40h",
    date: "2026-10-09",
    start: at(11),
    otherRequests: 0,
    quote: "Quick fitness Q&A, following up on your last reel.",
    message: "Quick fitness Q&A, following up on your last reel.",
  },
];

export const UPCOMING: UpcomingCall[] = [
  {
    id: "kabir",
    name: "Kabir Singh",
    handle: "@kabir.singh",
    avatar: "/avatars/kabir.png",
    kind: "video",
    minutes: 30,
    price: 1500,
    date: "2026-10-05",
    start: at(16),
  },
  {
    id: "ananya",
    name: "Ananya Rao",
    handle: "@ananya.rao",
    avatar: "/avatars/ananya.png",
    kind: "voice",
    minutes: 15,
    price: 800,
    date: "2026-10-07",
    start: at(18),
  },
  {
    id: "meera",
    name: "Meera Iyer",
    handle: "@meera.iyer",
    avatar: "/avatars/meera.png",
    kind: "video",
    minutes: 30,
    price: 1500,
    date: "2026-10-10",
    start: at(12),
  },
];

/** Later bookings, used to warn when unavailable days overlap a booked call. */
export const LATER_CALLS = [
  { name: "Ananya Rao", date: "2026-10-21", start: at(18), kind: "Voice" },
  { name: "Mamaearth", date: "2026-10-22", start: at(14), kind: "Video" },
];

export const PAST_CALLS = [
  { name: "Rohan Mehta", date: "2026-09-28", kind: "voice", minutes: 15, price: 800 },
  { name: "Ishita Verma", date: "2026-09-24", kind: "video", minutes: 30, price: 1500 },
  { name: "Kabir Singh", date: "2026-09-19", kind: "video", minutes: 30, price: 1500 },
  { name: "Rohan Mehta", date: "2026-09-11", kind: "voice", minutes: 15, price: 800 },
] as const;

const on = (...blocks: [number, number][]) => ({
  enabled: true,
  blocks: blocks.map(([start, end]) => ({ start: at(start), end: at(end) })),
});

export const WEEKLY_HOURS: WeeklyHours = {
  Monday: on([10, 13], [15, 18]),
  Tuesday: on([10, 13], [14, 18]),
  Wednesday: on([10, 18]),
  Thursday: on([11, 13], [14, 18]),
  Friday: on([10, 16]),
  Saturday: on([11, 14]),
  Sunday: { enabled: false, blocks: [] },
};

export const RECOMMENDED_RULES: BookingRules = {
  breakBetween: "15 min",
  notice: "24 hours",
  horizon: "30 days ahead",
};

export const RULE_OPTIONS = {
  breakBetween: ["No break", "5 min", "10 min", "15 min", "30 min"],
  notice: ["2 hours", "12 hours", "24 hours", "48 hours"],
  horizon: ["14 days ahead", "30 days ahead", "60 days ahead", "90 days ahead"],
};

export const TIMEZONES = [
  "Asia/Kolkata (IST)",
  "Asia/Dubai (GST)",
  "Asia/Singapore (SGT)",
  "Europe/London (GMT)",
  "America/New_York (EST)",
];

export const AVAILABILITY: Availability = {
  timezone: TIMEZONES[0],
  hours: WEEKLY_HOURS,
  unavailable: [{ id: "travelling", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
  rules: RECOMMENDED_RULES,
};

export const PRICING: Pricing = { video: 1500, voice: 800 };
