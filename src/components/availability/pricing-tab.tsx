"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const CALLS = [
  { key: "video", label: "Video call", minutes: 30, icon: "VideoCamera" },
  { key: "voice", label: "Voice call", minutes: 15, icon: "Phone" },
] as const;

/** Figma has the tab but no frame behind it, so this stays small and in style. */
export function PricingTab() {
  const pricing = useStore((s) => s.pricing);
  const showToast = useStore((s) => s.showToast);
  const [draft, setDraft] = useState({ video: String(pricing.video), voice: String(pricing.voice) });
  const next = { video: Number(draft.video), voice: Number(draft.voice) };
  const changed = next.video !== pricing.video || next.voice !== pricing.voice;

  return (
    <form
      className="flex max-w-[716px] flex-col gap-[18px] rounded-[14px] border border-line p-4 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        useStore.setState({ pricing: next });
        showToast({ tone: "saved", message: "Pricing saved · Booked calls keep their price" });
      }}
    >
      <div>
        <h2 className="text-[16px]/[21px] font-semibold text-ink">Call prices</h2>
        <p className="mt-1 text-[13px]/[18px] text-muted">What fans pay for a call with you.</p>
      </div>
      <div className="divide-y divide-line">
        {CALLS.map((call) => (
          <div key={call.key} className="flex items-center gap-3 py-3">
            <span className="grid size-8 place-items-center rounded-lg bg-surface">
              <Icon name={call.icon} size={15} />
            </span>
            <label htmlFor={call.key} className="t14 flex-1 font-semibold text-ink">
              {call.label}
              <span className="t13 mt-0.5 block font-normal text-muted">{call.minutes} min</span>
            </label>
            <span className="t13 flex h-[33px] w-[110px] items-center rounded-lg border border-line-strong px-3 font-medium text-ink focus-within:border-ink">
              ₹
              <input
                id={call.key}
                inputMode="numeric"
                value={draft[call.key]}
                onChange={(e) =>
                  setDraft({ ...draft, [call.key]: e.target.value.replace(/\D/g, "").slice(0, 6) })
                }
                className="ml-1 w-full min-w-0 bg-transparent"
              />
            </span>
          </div>
        ))}
      </div>
      <Button
        type="submit"
        disabled={!changed || !next.video || !next.voice}
        className="self-start disabled:bg-[#eceae7] disabled:text-[#a09fa8]"
      >
        Save pricing
      </Button>
    </form>
  );
}
