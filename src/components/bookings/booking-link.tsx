"use client";

import Link from "next/link";
import { BOOKING_LINK } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

function useCopyLink() {
  const showToast = useStore((s) => s.showToast);
  return async () => {
    try {
      await navigator.clipboard.writeText(`https://${BOOKING_LINK}`);
      showToast({ tone: "saved", message: "Booking link copied" });
    } catch {
      showToast({ tone: "saved", message: `Your booking link is ${BOOKING_LINK}` });
    }
  };
}

/** Pill in the bottom right corner of the availability screens. */
export function FloatingBookingLink() {
  const copy = useCopyLink();
  return (
    <aside
      aria-label="Your booking page"
      className="fixed right-2 bottom-4 z-20 flex items-center gap-2.5 min-[380px]:right-4 rounded-full border border-line bg-white p-2 pl-4 shadow-menu sm:right-8 sm:bottom-6"
    >
      <Icon name="Globe" className="hidden min-[380px]:block" />
      <p className="w-28 text-ink">
        <span className="t11 block font-medium text-muted">Your booking page</span>
        <span className="t13 block font-semibold">{BOOKING_LINK}</span>
      </p>
      <Button variant="outline" size="sm" className="rounded-full!" onClick={copy}>
        Copy
      </Button>
      <Link
        href="/website"
        target="_blank"
        className="t13 flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 font-semibold text-white hover:bg-body"
      >
        <Icon name="ArrowUpRight" size={14} />
        Open
      </Link>
    </aside>
  );
}

/** Card version from frame C36. */
export function BookingLinkCard() {
  const copy = useCopyLink();
  return (
    <section className="flex flex-col gap-3 rounded-[14px] border border-line p-5">
      <h3 className="t14 font-semibold text-ink">Your booking link</h3>
      <p className="text-[12px]/[17px] text-muted">
        One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and
        tell us who they are when booking.
      </p>
      <div className="flex items-center gap-2 rounded-[10px] bg-surface p-1.5 pl-3">
        <Icon name="LinkSimple" size={14} />
        <span className="t13 flex-1 font-medium text-ink">{BOOKING_LINK}</span>
        <Button variant="outline" size="sm" onClick={copy}>
          Copy
        </Button>
      </div>
      <Link
        href="/website"
        target="_blank"
        className="tap t12 flex items-center gap-1 self-start font-medium hover:underline"
      >
        <Icon name="ArrowUpRight" size={12} />
        Preview booking page
      </Link>
    </section>
  );
}
