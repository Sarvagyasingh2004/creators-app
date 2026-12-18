import { isScreenMode } from "./store";

/**
 * A few Figma frames differ from the rest of the file in ways the app should
 * not copy (an older beige palette, missing sidebar items). They are only
 * applied on the /screens links, so those pages still match their frame.
 */
type Quirks = {
  /** Beige greys and a white sidebar. */
  beige?: boolean;
  /** Sidebar items the frame leaves out. */
  hide?: string[];
  /** Sidebar item the frame highlights. */
  active?: string;
  /** The barter status runs past the edge of its card in Figma; the app wraps it. */
  cutBarterLine?: boolean;
};

const SHORT_NAV = ["/automation", "/learn"];

const QUIRKS: Record<string, Quirks> = {
  C5: { cutBarterLine: true },
  C25: { beige: true, hide: SHORT_NAV },
  C26: { beige: true, hide: SHORT_NAV },
  C26b: { beige: true, hide: SHORT_NAV },
  C27: { beige: true },
  C40: { hide: SHORT_NAV },
  C40b: { hide: SHORT_NAV },
  C51: { active: "/bookings" },
  C51b: { active: "/bookings" },
};

export function frameQuirks(): Quirks {
  if (!isScreenMode()) return {};
  return QUIRKS[new URLSearchParams(window.location.search).get("screen") ?? ""] ?? {};
}
