"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import { formatRange, formatTime } from "@/lib/time";
import { DAYS, type Day, type DayHours, type TimeBlock, type WeeklyHours } from "@/lib/types";
import { Checkbox } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { SelectMenu, type Option } from "@/components/ui/select-menu";
import { CopyHoursPopover } from "./copy-hours-popover";

export type HoursPreset = { adding?: Day; copying?: Day };

const STEP = 30;
const DAY_END = 24 * 60;
const DEFAULT_BLOCK: TimeBlock = { start: 10 * 60, end: 18 * 60 };

/** The block being added (`index` null) or changed. */
type Editing = { day: Day; index: number | null };

export function WeeklyHoursCard({
  hours,
  onChange,
  preset,
}: {
  hours: WeeklyHours;
  onChange: (hours: WeeklyHours) => void;
  preset: HoursPreset;
}) {
  const [editing, setEditing] = useState<Editing | null>(
    preset.adding ? { day: preset.adding, index: null } : null,
  );
  const [copying, setCopying] = useState<Day | null>(preset.copying ?? null);

  const setDay = (day: Day, value: DayHours) => onChange({ ...hours, [day]: value });

  function saveBlock({ day, index }: Editing, block: TimeBlock) {
    const others = hours[day].blocks.filter((_, i) => i !== index);
    setDay(day, { enabled: true, blocks: [...others, block].sort((a, b) => a.start - b.start) });
    setEditing(null);
  }

  function removeBlock({ day, index }: Editing) {
    const blocks = hours[day].blocks.filter((_, i) => i !== index);
    setDay(day, { enabled: blocks.length > 0, blocks });
    setEditing(null);
  }

  return (
    <section
      aria-labelledby="weekly-hours"
      className="flex min-w-0 flex-1 flex-col gap-[18px] rounded-[14px] border border-line p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="weekly-hours" className="text-[16px]/[21px] font-semibold text-ink">
          Weekly hours
        </h2>
        <p className="text-[13px]/[18px] text-muted">
          Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls
          follow your AI agent’s hours while it’s on.
        </p>
      </div>

      <ul className="divide-y divide-line">
        {DAYS.map((day) => {
          const { enabled, blocks } = hours[day];
          const active = editing?.day === day ? editing : null;

          return (
            <li
              key={day}
              className="relative flex flex-wrap items-center gap-x-4 gap-y-2 py-3 sm:flex-nowrap"
            >
              <Checkbox
                size={20}
                checked={enabled}
                label={`Available on ${day}`}
                onChange={(on) => {
                  setEditing(null);
                  setDay(day, { enabled: on, blocks: on ? [DEFAULT_BLOCK] : [] });
                }}
              />
              <span
                className={cx(
                  "t14 w-[84px] shrink-0 min-[1400px]:w-[100px]",
                  enabled ? "font-semibold text-ink" : "font-medium text-subtle",
                )}
              >
                {day}
              </span>

              <div className="order-last flex w-full min-w-0 flex-wrap items-center gap-2 sm:order-none sm:w-auto sm:flex-1">
                {!enabled && <span className="t13 text-subtle">Unavailable</span>}
                {blocks.map((block, index) =>
                  active?.index === index ? null : (
                    <button
                      key={`${block.start}-${block.end}`}
                      type="button"
                      onClick={() => setEditing({ day, index })}
                      aria-label={`Change ${day} ${formatRange(block)}`}
                      className="t13 rounded-lg border border-line-strong bg-white px-3 py-[7px] font-medium text-ink hover:border-ink"
                    >
                      {formatRange(block)}
                    </button>
                  ),
                )}
                {enabled && !active && (
                  <button
                    type="button"
                    onClick={() => setEditing({ day, index: null })}
                    aria-label={`Add hours on ${day}`}
                    className="grid size-[30px] place-items-center rounded-lg border border-line text-[16px]/[21px] font-medium hover:border-ink"
                  >
                    +
                  </button>
                )}
                {active && (
                  <BlockEditor
                    key={active.index ?? "new"}
                    initial={active.index === null ? null : blocks[active.index]}
                    taken={blocks.filter((_, i) => i !== active.index)}
                    startOpen={preset.adding === day}
                    onSave={(block) => saveBlock(active, block)}
                    onCancel={() => setEditing(null)}
                    onRemove={active.index === null ? undefined : () => removeBlock(active)}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => setCopying(copying === day ? null : day)}
                aria-expanded={copying === day}
                aria-label={`Copy ${day}’s hours to other days`}
                data-copy-hours
                className={cx(
                  "tap t12 ml-auto w-[30px] text-left hover:text-ink",
                  copying === day ? "font-semibold text-ink" : "font-medium text-subtle",
                )}
              >
                Copy
              </button>
              {copying === day && (
                <CopyHoursPopover
                  source={day}
                  hours={hours}
                  onClose={() => setCopying(null)}
                  onCopy={(targets) => {
                    onChange({
                      ...hours,
                      ...Object.fromEntries(targets.map((target) => [target, hours[day]])),
                    });
                    setCopying(null);
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>

      <p className="flex gap-2.5 rounded-[10px] bg-surface px-3.5 py-3 text-[12px]/[18px]">
        <Icon name="Shield" size={14} />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request
        needs your approval, and unanswered requests expire after 48h or 2h before the call.
      </p>
    </section>
  );
}

/** First gap after the existing hours: an hour later, two hours long (6 PM → 7–9 PM). */
function suggestBlock(taken: TimeBlock[]): TimeBlock {
  const last = Math.max(0, ...taken.map((b) => b.end));
  if (!last) return DEFAULT_BLOCK;
  if (last + 60 + STEP <= DAY_END - STEP) {
    return { start: last + 60, end: Math.min(last + 180, DAY_END - STEP) };
  }
  const first = Math.min(...taken.map((b) => b.start));
  return { start: Math.max(0, first - 180), end: Math.max(STEP, first - 60) };
}

/** Frame C25: two time lists, confirm and cancel. */
function BlockEditor({
  initial,
  taken,
  startOpen,
  onSave,
  onCancel,
  onRemove,
}: {
  initial: TimeBlock | null;
  taken: TimeBlock[];
  startOpen: boolean;
  onSave: (block: TimeBlock) => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const [block, setBlock] = useState(() => initial ?? suggestBlock(taken));
  /** The next block after `start`; hours can't run into it. */
  const limit = (start: number) =>
    Math.min(DAY_END - STEP, ...taken.filter((b) => b.start > start).map((b) => b.start));
  const overlaps = (time: number) => taken.some((b) => time >= b.start && time <= b.end);

  const starts: Option<number>[] = [];
  for (let time = 0; time < DAY_END - STEP; time += STEP) {
    starts.push({ value: time, label: formatTime(time), inUse: overlaps(time) });
  }
  const ends: Option<number>[] = [];
  for (let time = block.start + STEP; time <= DAY_END - STEP; time += STEP) {
    ends.push({ value: time, label: formatTime(time), inUse: time > limit(block.start) });
  }

  function changeStart(start: number) {
    const end =
      block.end > start && block.end <= limit(start) ? block.end : Math.min(start + 120, limit(start));
    setBlock({ start, end });
  }

  const select =
    "min-w-[92px] justify-between gap-1.5 rounded-lg border border-line bg-white px-2.5 py-[7px] data-open:border-ink data-open:shadow-[inset_0_0_0_0.5px_var(--color-ink)]";
  const valid = !overlaps(block.start) && block.end > block.start;

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-surface px-1.5 py-1">
      <SelectMenu
        label="Start time"
        value={block.start}
        options={starts}
        onChange={changeStart}
        footnote="Times already in your hours are greyed out."
        className={select}
        menuClassName="left-0 top-[78px]"
        startOpen={startOpen}
      />
      <span className="t13 text-muted">–</span>
      <SelectMenu
        label="End time"
        value={block.end}
        options={ends}
        onChange={(end) => setBlock({ ...block, end })}
        className={select}
        menuClassName="left-0 top-[78px]"
      />
      <button
        type="button"
        onClick={() => onSave(block)}
        disabled={!valid}
        aria-label="Save these hours"
        className="grid size-7 place-items-center rounded-lg bg-ink text-white hover:bg-body disabled:bg-disabled"
      >
        <Icon name="Check" size={14} />
      </button>
      <button
        type="button"
        onClick={onCancel}
        aria-label="Cancel"
        className="grid size-7 place-items-center rounded-lg border border-line text-muted hover:border-ink hover:text-ink"
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="m2 2 12 12M14 2 2 14" />
        </svg>
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="tap t12 px-1.5 font-medium text-danger hover:underline"
        >
          Remove
        </button>
      )}
    </div>
  );
}
