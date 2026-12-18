"use client";

import { useId, useState } from "react";
import { cx } from "@/lib/cx";
import { LATER_CALLS, UPCOMING } from "@/lib/data";
import {
  daysBetween,
  FIRST_OPEN_DATE,
  formatDate,
  formatDateSpan,
  formatTime,
  monthGrid,
  monthTitle,
  TODAY,
} from "@/lib/time";
import type { UnavailableRange } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CloseButton, Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { KIND } from "@/components/bookings/kind";

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const BOOKED = [...UPCOMING.map((c) => ({ ...c, kind: KIND[c.kind].label })), ...LATER_CALLS];

/** Frame C27: pick a range, add a note, see which booked calls it touches. */
export function UnavailableDaysDialog({
  existing,
  sample,
  onAdd,
  onClose,
}: {
  existing: UnavailableRange[];
  /** Start with the dates filled in as in the Figma frame. */
  sample?: boolean;
  onAdd: (range: UnavailableRange) => void;
  onClose: () => void;
}) {
  const [from, setFrom] = useState<string | null>(sample ? "2026-10-20" : null);
  const [to, setTo] = useState<string | null>(sample ? "2026-10-22" : null);
  const [note, setNote] = useState(sample ? "Goa shoot" : "");
  const [shown, setShown] = useState(() => ({
    year: Number(TODAY.slice(0, 4)),
    month: Number(TODAY.slice(5, 7)) - 1,
  }));
  const id = useId();

  const isTaken = (date: string) => existing.some((r) => date >= r.from && date <= r.to);
  const weeks = monthGrid(shown.year, shown.month);
  const monthKey = `${shown.year}-${String(shown.month + 1).padStart(2, "0")}`;
  const takenHere = existing.filter((r) => r.from.startsWith(monthKey) || r.to.startsWith(monthKey));
  const end = to ?? from;
  const affected = from && end ? BOOKED.filter((c) => c.date >= from && c.date <= end) : [];
  const days = from && end ? daysBetween(from, end) : 0;

  function pick(date: string) {
    const crossesTaken = from && existing.some((r) => r.from > from && r.to < date);
    if (from && !to && date > from && !crossesTaken) return setTo(date);
    setFrom(date);
    setTo(null);
  }

  function move(by: number) {
    const next = new Date(Date.UTC(shown.year, shown.month + by, 1));
    setShown({ year: next.getUTCFullYear(), month: next.getUTCMonth() });
  }

  return (
    <Dialog
      label="Add unavailable days"
      onClose={onClose}
      className="mt-[max(16px,min(60px,calc(50dvh-397px)))]! w-[560px]"
    >
      <form
        className="flex flex-col gap-[18px] p-5 sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          if (from && end) onAdd({ id: `${from}-${end}`, from, to: end, note: note.trim() || "Unavailable" });
        }}
      >
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <h2 className="text-[20px]/[26px] font-semibold text-ink">Add unavailable days</h2>
            <p className="t13 text-muted">
              Pick the days you’re not available. No one can book you on these days.
            </p>
          </div>
          <CloseButton onClick={onClose} className="mt-[3px] h-fit text-[14px]" />
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-line p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <MonthButton
              icon="CaretLeft"
              label="Previous month"
              disabled={monthKey <= TODAY.slice(0, 7)}
              onClick={() => move(-1)}
            />
            <h3 aria-live="polite" className="t14 font-semibold text-ink">
              {monthTitle(shown.year, shown.month)}
            </h3>
            <MonthButton icon="CaretRight" label="Next month" onClick={() => move(1)} />
          </div>
          <div aria-hidden className="t11 grid h-6 grid-cols-7 place-items-center font-medium text-subtle">
            {WEEK.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          {weeks.map((week, w) => (
            <div key={w} className="grid grid-cols-7">
              {week.map((date, d) => {
                if (!date) return <span key={d} className="h-9" />;
                const taken = isTaken(date);
                const disabled = taken || date < FIRST_OPEN_DATE;
                const isStart = date === from;
                const isEnd = date === end;
                const inside = Boolean(from && end && date > from && date < end);
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={disabled}
                    onClick={() => pick(date)}
                    aria-label={`${formatDate(date)}${taken ? ", already unavailable" : ""}`}
                    aria-pressed={isStart || isEnd || inside}
                    className={cx(
                      "t13 h-9 text-ink",
                      taken && "text-subtle!",
                      disabled && !taken && "text-disabled!",
                      !disabled && !isStart && !isEnd && !inside && "rounded-lg hover:bg-surface",
                      (isStart || isEnd) && "bg-ink font-semibold text-white!",
                      isStart && "rounded-l-lg",
                      isEnd && "rounded-r-lg",
                      inside && "bg-[#e2e0e6] font-semibold",
                    )}
                  >
                    {Number(date.slice(8))}
                  </button>
                );
              })}
            </div>
          ))}
          {takenHere.map((r) => (
            <p key={r.id} className="t11 text-subtle">
              {formatDateSpan(r.from, r.to)} is already unavailable ({r.note})
            </p>
          ))}
        </div>

        <p className="t13 flex items-center gap-2 rounded-[10px] bg-surface px-3 py-2.5 font-semibold text-ink">
          <Icon name="Calendar" size={14} />
          {from && end ? (
            <>
              {formatDate(from)}
              {end !== from && ` – ${formatDate(end)}`} · {days} day{days > 1 && "s"} unavailable
            </>
          ) : (
            <span className="font-medium text-muted">Pick a first and last day</span>
          )}
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={id} className="t12 font-semibold">
            Note for yourself (optional)
          </label>
          <input
            id={id}
            value={note}
            maxLength={40}
            placeholder="e.g. Travelling"
            onChange={(e) => setNote(e.target.value)}
            className="h-10 rounded-[10px] border border-line px-3 text-[14px]/[18px] text-ink focus:border-ink"
          />
        </div>

        {affected.length > 0 && (
          <div className="flex flex-col gap-2.5 rounded-xl bg-warn-soft px-4 py-3.5 text-warn">
            <h3 className="t13 flex items-center gap-2 font-semibold">
              <Icon name="Warning" size={14} />
              {affected.length === 1
                ? "1 booked call falls on these days"
                : `${affected.length} booked calls fall on these days`}
            </h3>
            {affected.map((call) => (
              <p key={call.name + call.date} className="t12 flex flex-wrap items-center gap-x-2 text-muted">
                <b className="t13 font-semibold text-ink">{call.name}</b>
                {formatDate(call.date)} · {formatTime(call.start)} · {call.kind}
              </p>
            ))}
            <p className="text-[13px]/[19px]">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your
              booking link to pick another time.
            </p>
          </div>
        )}

        <div className="flex items-start justify-end gap-2.5">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!from} className="disabled:bg-[#eceae7] disabled:text-[#a09fa8]">
            Add unavailable days
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function MonthButton({
  icon,
  label,
  ...rest
}: { icon: "CaretLeft" | "CaretRight"; label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="relative text-body before:absolute before:-inset-2.5 hover:text-ink disabled:text-body/60"
      {...rest}
    >
      <Icon name={icon} size={14} />
    </button>
  );
}
