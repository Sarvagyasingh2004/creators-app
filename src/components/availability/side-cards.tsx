"use client";

import { RECOMMENDED_RULES, RULE_OPTIONS } from "@/lib/data";
import { cx } from "@/lib/cx";
import { frameQuirks } from "@/lib/frame-quirks";
import { dayOfMonth, monthShort } from "@/lib/time";
import type { BookingRules, UnavailableRange } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CloseButton } from "@/components/ui/dialog";
import { SelectMenu } from "@/components/ui/select-menu";

export function UnavailableDaysCard({
  ranges,
  onAdd,
  onRemove,
}: {
  ranges: UnavailableRange[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-[14px] border border-line p-5">
      <h2 className="t15 font-semibold text-ink">Unavailable days</h2>
      <p className="t12 text-muted">
        No one can book you on these days. If your AI agent is on, it still takes brand calls.
      </p>
      {ranges.map(({ id, from, to, note }) => (
        <div key={id} className="flex items-center gap-3 rounded-[10px] bg-surface px-3 py-2.5">
          <p className="min-w-11 text-center">
            <span className="t10 block font-semibold text-subtle uppercase">
              {monthShort(from)}
              {monthShort(from) !== monthShort(to) && `–${monthShort(to)}`}
            </span>
            <span className="t15 block font-semibold text-ink">
              {dayOfMonth(from)}
              {from !== to && `–${dayOfMonth(to)}`}
            </span>
          </p>
          <div className="min-w-0 flex-1">
            <h3 className="t13 truncate font-semibold text-ink">{note}</h3>
            <p className="t12 mt-0.5 text-muted">Unavailable all day</p>
          </div>
          <CloseButton
            onClick={() => onRemove(id)}
            label={`Remove ${note}`}
            className="text-[12px] text-subtle"
          />
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={onAdd}>
        Add unavailable days
      </Button>
    </section>
  );
}

const RULES = [
  { key: "breakBetween", label: "Break between calls" },
  { key: "notice", label: "Notice before a booking" },
  { key: "horizon", label: "Book up to" },
] as const;

export function BookingRulesCard({
  rules,
  onChange,
}: {
  rules: BookingRules;
  onChange: (rules: BookingRules) => void;
}) {
  return (
    <section className="flex flex-col gap-3.5 rounded-[14px] border border-line p-5">
      <h2 className="t15 font-semibold text-ink">Booking rules</h2>
      <p className="t12 text-muted">Recommended settings — most creators keep these.</p>
      {RULES.map(({ key, label }) => (
        <div key={key} className="flex items-center justify-between gap-2.5">
          <span className="t13 font-medium">{label}</span>
          <SelectMenu
            label={label}
            value={rules[key]}
            options={RULE_OPTIONS[key].map((option) => ({ value: option, label: option }))}
            onChange={(value) => onChange({ ...rules, [key]: value })}
            className="gap-1.5 rounded-lg bg-surface px-2.5 py-[7px] hover:bg-line"
            menuClassName="right-0 top-[calc(100%+6px)]"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange(RECOMMENDED_RULES)}
        className="tap t12 self-start font-semibold hover:underline"
      >
        Reset to recommended
      </button>
    </section>
  );
}

export function BarterCard() {
  return (
    <section className="flex flex-col gap-2.5 overflow-hidden rounded-[14px] border border-line p-5">
      <h2 className="t15 font-semibold text-ink">Barter collaborations</h2>
      <p className="t12 text-muted">
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram
        follower count.
      </p>
      <p
        className={cx(
          "t13 flex items-center gap-2 font-semibold text-ink",
          frameQuirks().cutBarterLine && "whitespace-nowrap",
        )}
      >
        <span className="size-2 shrink-0 rounded-full bg-ink" />
        Available to you — under 10,000 Instagram followers
      </p>
      <p className="t12 text-muted">
        AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
      </p>
    </section>
  );
}
