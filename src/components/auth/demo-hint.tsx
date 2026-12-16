"use client";

import Link from "next/link";
import { useState } from "react";
import { DEMO } from "@/lib/auth";
import { CloseButton } from "@/components/ui/dialog";

/** Reviewer helper, not part of the design: how to get past the mocked backend. */
export function DemoHint() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <aside
      aria-label="Demo details"
      className="t12 fixed bottom-4 left-4 z-30 hidden w-[232px] rounded-xl border border-line bg-white p-3 text-muted shadow-menu min-[1100px]:block"
    >
      <div className="mb-1.5 flex items-center justify-between font-semibold text-ink">
        Demo details
        <CloseButton onClick={() => setOpen(false)} className="text-[10px]" label="Hide demo details" />
      </div>
      <p>{DEMO.email}</p>
      <p>Password: {DEMO.password}</p>
      <p className="mt-1.5">{DEMO.phone}</p>
      <p>Code for any number: {DEMO.otp}</p>
      <p className="mt-1.5">Any other email starts a new account.</p>
      <Link href="/screens" className="mt-1.5 inline-block font-semibold text-ink underline">
        See every Figma screen
      </Link>
    </aside>
  );
}
