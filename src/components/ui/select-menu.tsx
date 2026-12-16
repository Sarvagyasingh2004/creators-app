"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";
import { useDismiss } from "./popover";

export type Option<T> = { value: T; label: string; inUse?: boolean };

/**
 * Button + list, styled after the time list in frame C25. Used for times,
 * booking rules and the timezone.
 */
export function SelectMenu<T extends string | number>({
  label,
  value,
  options,
  onChange,
  footnote,
  className,
  menuClassName,
  caretSize = 11,
  startOpen = false,
  leading,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  footnote?: string;
  className?: string;
  menuClassName?: string;
  caretSize?: number;
  startOpen?: boolean;
  leading?: React.ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false));
  const list = useRef<HTMLDivElement>(null);

  // Keep the selected option in view, two rows below the top like the design.
  useEffect(() => {
    if (!open) return;
    const selected = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!selected || !list.current) return;
    list.current.scrollTop = selected.offsetTop - 66;
    selected.focus({ preventScroll: true });
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [
      ...(list.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? []),
    ];
    const index = items.indexOf(document.activeElement as HTMLElement);
    items.at(Math.max(0, Math.min(items.length - 1, index + (e.key === "ArrowDown" ? 1 : -1))))?.focus();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${options.find((o) => o.value === value)?.label ?? value}`}
        onClick={() => setOpen(!open)}
        className={cx("t13 flex items-center font-medium whitespace-nowrap text-ink", className)}
        data-open={open || undefined}
      >
        {leading}
        {options.find((o) => o.value === value)?.label ?? value}
        <Icon name="CaretDown" size={caretSize} className="text-body" />
      </button>

      {open && (
        <div
          className={cx(
            "animate-rise absolute z-30 w-[190px] rounded-[10px] border border-line bg-white p-1.5 shadow-menu",
            footnote && "pb-2.5",
            menuClassName,
          )}
        >
          <div
            ref={list}
            role="listbox"
            aria-label={label}
            onKeyDown={onKeyDown}
            className="relative flex max-h-[196px] flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]"
          >
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  aria-disabled={option.inUse || undefined}
                  disabled={option.inUse}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cx(
                    "t13 flex h-[31px] shrink-0 items-center justify-between rounded-md px-2.5 text-left focus-visible:bg-surface focus-visible:outline-none",
                    selected ? "bg-surface font-semibold text-ink" : "text-ink hover:bg-surface",
                    option.inUse && "text-disabled! hover:bg-transparent!",
                  )}
                >
                  {option.label}
                  {option.inUse && <span className="t10 font-medium">In use</span>}
                  {selected && !option.inUse && <Icon name="Check" size={12} />}
                </button>
              );
            })}
          </div>
          {footnote && (
            <p className="t11 mt-0.5 border-t border-line pt-0.5 text-subtle">{footnote}</p>
          )}
        </div>
      )}
    </div>
  );
}
