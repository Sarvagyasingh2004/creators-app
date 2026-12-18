# Creators.app: login and booking flows

Frontend assignment for the Full Stack Developer role, built from the
[Figma design](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1).

**Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Zustand**

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

`npm run build && npm start` runs the production build. No environment variables are needed.

## Tests

```bash
npx playwright install   # first time only
npm test
```

The Playwright suite covers the login, booking and availability flows on a desktop and a phone, plus every
Figma screen at seven widths from 320 to 1920px, with an axe accessibility scan on each. The scan leaves out
colour contrast, because a few greys in the design are lighter than WCAG AA asks for.

## Review it quickly

Open **`/screens`**. It lists every Figma frame and opens each one in exactly that state,
so it can be compared with the design side by side at 1440px wide.

To walk through the real flows:

| | |
| --- | --- |
| Existing creator | `aanya@example.com` / `Aanya@123` |
| Existing creator by phone | `+91 98765 43210`, code `482916` |
| New creator | Any other email or phone number (the code is always `482916`) |

- **New creator:** sign up → profile and photo crop → website → bookings intro → set hours → bookings.
- **Existing creator:** goes straight to bookings, as the dev note in Figma asks.
- **Call reminders:** open **Home** and wait a moment for "Starts in 10 min". "Remind me in 5 min"
  skips ahead to the call going live, and Bookings then shows the live state.

## How it is organised

```
src/app                     routes
src/components/auth         login steps, one component per Figma step
src/components/bookings     requests, side panel, decline dialog, upcoming calls
src/components/availability weekly hours, copy popover, calendar, unsaved changes
src/components/shell        sidebar, toast, call reminder, lobby
src/components/ui           button, dialog, checkbox, select menu, icons
src/lib/auth.ts             mocked auth API (async, ready to swap for fetch)
src/lib/store.ts            app state, saved in localStorage
tests                       Playwright suite
src/app/globals.css         design tokens taken from the Figma variables
```

Icons and avatars are exported from the Figma file. Dialogs use the native `<dialog>` element, so
focus trapping and Escape come from the browser.

## Decisions where the design was open

- **Backend is mocked in the browser.** New accounts and bookings live in `localStorage`. Passwords are
  stored as a plain SHA-256 hash, which is fine for a demo and not for production.
- **The date is pinned** to Monday 5 October 2026, the "today" in the design.
- **One palette.** A few availability frames (C25, C26, C26b, C27) use older beige greys. The app uses the
  lavender greys from the other frames, while `/screens` shows those frames in beige, as drawn.
- **Booking frames differ slightly** (photos or initials, Brands/Fans tabs, summary cards). The app follows
  C1, and `/screens` shows each variation as drawn.
- **No frame exists for** the Pricing tab, the call lobby, past calls, details of an accepted call, or the
  confirmation before cancelling all calls. These are small additions in the same style.
- **Responsive layout** for tablet and phone is also my own, since Figma only has desktop frames.
- The "Demo details" box on the login page is a reviewer aid and not part of the design.
