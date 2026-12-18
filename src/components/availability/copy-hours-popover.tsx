"use client";

import { useEffect, useRef, useState } from "react";
import { formatRange, listDays, sameHours } from "@/lib/time";
import { DAYS, type Day, type WeeklyHours } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form";

const WEEKDAYS: readonly Day[] = DAYS.slice(0, 5);

/**
 * Frames C26 and C26b. Weekdays start ticked; once they all match, the next
 * open day is ticked instead. Days with the same hours can't be picked.
 */
export function CopyHoursPopover({
  source,
  hours,
  onCopy,
  onClose,
}: {
  source: Day;
  hours: WeeklyHours;
  onCopy: (days: Day[]) => void;
  onClose: () => void;
}) {
  const others = DAYS.filter((day) => day !== source);
  const same = others.filter((day) => sameHours(hours[day], hours[source]));
  const different = others.filter((day) => !same.includes(day));

  const [picked, setPicked] = useState<Day[]>(() => {
    const weekdays = different.filter((day) => WEEKDAYS.includes(day));
    return weekdays.length ? weekdays : different.filter((day) => hours[day].enabled).slice(0, 1);
  });

  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onPress = (e: PointerEvent) => {
      const target = e.target as Element;
      if (!ref.current?.contains(target) && !target.closest("[data-copy-hours]")) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const { enabled, blocks } = hours[source];

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Copy ${source}’s hours`}
      className="animate-rise absolute top-[calc(50%+55px)] right-0 z-30 flex w-[280px] flex-col gap-2.5 rounded-xl border border-line bg-white p-4 shadow-[0_8px_24px_rgb(0_0_0/0.16)]"
    >
      <h3 className="t14 font-semibold text-ink">Copy {source}’s hours to</h3>
      <p className="t12 text-muted">{enabled ? blocks.map(formatRange).join(", ") : "Unavailable"}</p>
      {same.length > 0 && (
        <p className="t12 rounded-lg bg-surface px-2.5 py-2">
          {listDays(same)} already {same.length === 1 ? "has" : "have"} these hours — nothing to copy there.
        </p>
      )}
      {others.map((day) => {
        const isSame = same.includes(day);
        const note = isSame
          ? "Same hours"
          : !hours[day].enabled
            ? "Turns it on"
            : !enabled
              ? "Turns it off"
              : null;
        return (
          <Checkbox
            key={day}
            checked={isSame || picked.includes(day)}
            disabled={isSame}
            onChange={(on) => setPicked(on ? [...picked, day] : picked.filter((d) => d !== day))}
            className="h-[26px] gap-2.5"
          >
            <span
              className={`t13 flex items-center justify-between font-medium ${isSame ? "text-subtle" : ""}`}
            >
              {day}
              {note && <span className="t11 text-subtle">{note}</span>}
            </span>
          </Checkbox>
        );
      })}
      <p className="t11 text-subtle">Replaces the hours on the days you pick.</p>
      <div className="flex items-start justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          size="sm"
          disabled={picked.length === 0}
          className="disabled:bg-[#eceae7] disabled:text-[#a09fa8]"
          onClick={() => onCopy(picked)}
        >
          {picked.length === 0
            ? "Copy"
            : picked.length === 1
              ? `Copy to ${picked[0]}`
              : `Copy to ${picked.length} days`}
        </Button>
      </div>
    </div>
  );
}
