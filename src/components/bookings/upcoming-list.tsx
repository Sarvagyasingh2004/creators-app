"use client";

import { cx } from "@/lib/cx";
import { useStore } from "@/lib/store";
import { dayOfMonth, formatPrice, formatRange, TODAY, weekday } from "@/lib/time";
import type { UpcomingCall } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Avatar, Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { KIND } from "./kind";

export function UpcomingList({
  calls,
  showPhotos,
  menuOpen,
  onMenu,
  onDetails,
}: {
  calls: UpcomingCall[];
  showPhotos: boolean;
  menuOpen: boolean;
  onMenu: () => void;
  onDetails: (id: string) => void;
}) {
  const phase = useStore((s) => s.phase);
  const join = () => useStore.setState({ lobbyOpen: true, notice: null });

  return (
    <ul className="divide-y divide-line rounded-[14px] border border-line">
      {calls.map((call, index) => {
        const isToday = call.date === TODAY;
        const isNext = index === 0 && isToday;
        const { label, icon } = KIND[call.kind];

        return (
          <li key={call.id} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5">
            <div
              className={cx(
                "flex h-[54px] shrink-0 flex-col items-center gap-0.5 rounded-[10px] py-2",
                showPhotos ? "w-[54px]" : "w-14",
                isToday ? "bg-ink text-white" : "bg-surface text-ink",
              )}
            >
              <span
                className={cx(
                  "t10 font-semibold tracking-[0.5px] uppercase",
                  isToday ? "text-night-text" : "text-subtle",
                )}
              >
                {isToday ? "Today" : weekday(call.date)}
              </span>
              <span className="text-[18px]/[23px] font-semibold">{dayOfMonth(call.date)}</span>
            </div>

            <div className="flex min-w-0 flex-1 basis-40 gap-2">
              <Avatar name={call.name} src={showPhotos ? call.avatar : undefined} />
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="t14 font-semibold text-ink">{call.name}</h3>
                <p className="t13 flex gap-2 text-muted">
                  <Icon name={icon} size={13} className="mt-0.5 text-body" />
                  <span>
                    {formatRange({ start: call.start, end: call.start + call.minutes })} · {label} ·{" "}
                    {call.minutes} min · {formatPrice(call.price)}
                  </span>
                </p>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-4">
              {!isNext && (
                <Button variant="outline" size="sm" onClick={() => onDetails(call.id)}>
                  Details
                </Button>
              )}
              {isNext && phase === "upcoming" && (
                <Chip large tone="plain" icon="Clock" iconSize={12}>
                  Starts in 2h 15m
                </Chip>
              )}
              {isNext && phase === "soon" && (
                <>
                  <Chip large tone="success" icon="Clock" iconSize={12}>
                    Starts in 8 min
                  </Chip>
                  <Button size="sm" icon="VideoCamera" onClick={join}>
                    Join
                  </Button>
                </>
              )}
              {isNext && phase === "live" && (
                <>
                  <Chip large tone="live">
                    <span className="size-1.5 rounded-full bg-danger" />
                    Live
                  </Chip>
                  <Button variant="danger" size="sm" icon="VideoCamera" onClick={join}>
                    Join now
                  </Button>
                </>
              )}
              <button
                type="button"
                data-call-menu
                onClick={onMenu}
                aria-label={`More options for ${call.name}`}
                aria-expanded={menuOpen}
                className="grid size-[34px] place-items-center rounded-lg hover:bg-surface"
              >
                <svg width="14" height="4" viewBox="0 0 14 4" fill="currentColor" aria-hidden>
                  <circle cx="2.2" cy="2" r="0.95" />
                  <circle cx="7" cy="2" r="0.95" />
                  <circle cx="11.8" cy="2" r="0.95" />
                </svg>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
