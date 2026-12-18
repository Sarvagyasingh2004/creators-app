"use client";

import { useStore } from "@/lib/store";
import { formatDate, formatTime, TODAY } from "@/lib/time";
import type { CallPhase } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Avatar, Chip } from "@/components/ui/chip";
import { Icon, type IconName } from "@/components/ui/icon";
import { GuardedLink } from "@/components/shell/guarded-link";
import { BookingLinkCard } from "./booking-link";
import { KIND } from "./kind";

export function RightColumn({
  summary,
  linkCard,
  needsResponse,
}: {
  summary: boolean;
  linkCard: boolean;
  needsResponse: number;
}) {
  return (
    <aside aria-label="Overview" className="flex w-full shrink-0 flex-col gap-4 xl:w-[340px]">
      {summary && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              compact
              icon="Bell"
              label="Needs your response"
              value={String(needsResponse).padStart(2, "0")}
            >
              2 from fans · 2 from brands
            </StatCard>
            <StatCard compact icon="Calendar" label="Upcoming this week" value="05">
              Next: Today, 4:00 PM
            </StatCard>
          </div>
          <StatCard icon="Wallet" label="Earned from calls · Oct" value="₹24,300">
            +18% vs September
          </StatCard>
        </>
      )}
      <NextCallCard />
      <section className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
        <Icon name="Sparkle" />
        <p className="t13 flex-1 font-medium text-ink">
          Your AI agent spoke with 2 brands — Zomato and Lenskart
        </p>
        <GuardedLink
          href="/brands"
          className="tap t13 flex items-center gap-1 font-semibold text-ink hover:underline"
        >
          View all
          <Icon name="CaretRight" size={12} />
        </GuardedLink>
      </section>
      {linkCard && <BookingLinkCard />}
    </aside>
  );
}

function StatCard({
  icon,
  label,
  value,
  compact,
  children,
}: {
  icon: IconName;
  label: string;
  value: string;
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={`flex flex-col gap-2 rounded-[14px] border border-line ${compact ? "p-3" : "p-5"}`}>
      <h3 className="t13 flex items-center gap-2 font-medium text-muted">
        <Icon name={icon} className="text-body" />
        {label}
      </h3>
      <p className="text-[24px]/[31px] font-semibold text-ink">{value}</p>
      <p className="t12 text-subtle">{children}</p>
    </section>
  );
}

const COPY: Record<
  CallPhase,
  (first: string) => { chip: string; when: string; button: string; hint: string }
> = {
  upcoming: () => ({
    chip: "Next call",
    when: "in 2h 15m",
    button: "Opens at 3:50 PM",
    hint: "You can join 10 minutes before the call.",
  }),
  soon: (first) => ({
    chip: "Next call",
    when: "in 8 min",
    button: "Join call",
    hint: `Check your camera and mic in the lobby before ${first} joins.`,
  }),
  live: (first) => ({
    chip: "Live now",
    when: "Started 2 min ago",
    button: "Join now",
    hint: `${first} is waiting for you.`,
  }),
};

const BUTTON = { upcoming: "night", soon: "white", live: "danger" } as const;

function NextCallCard() {
  const call = useStore((s) => s.upcoming[0]);
  const phase = useStore((s) => s.phase);
  if (!call) return null;

  const isToday = call.date === TODAY;
  const copy = COPY[phase](call.name.split(" ")[0]);

  return (
    <section
      aria-label="Next call"
      className="flex flex-col gap-3.5 rounded-[14px] bg-ink p-5 text-night-text"
    >
      <div className="flex items-center justify-between">
        <Chip tone="night">{copy.chip}</Chip>
        <span className="t12 font-medium">{isToday ? copy.when : formatDate(call.date)}</span>
      </div>
      <div className="flex items-center gap-3">
        <Avatar name={call.name} size={40} dark />
        <div className="flex flex-col gap-[3px]">
          <h3 className="t15 font-semibold text-white">{call.name}</h3>
          <p className="t12">
            {isToday ? "Today" : formatDate(call.date)} · {formatTime(call.start)} · {KIND[call.kind].label} ·{" "}
            {call.minutes} min
          </p>
        </div>
      </div>
      <Button
        size="sm"
        variant={BUTTON[phase]}
        disabled={phase === "upcoming"}
        onClick={() => useStore.setState({ lobbyOpen: true, notice: null })}
      >
        {isToday ? copy.button : `Opens at ${formatTime(call.start - 10)}`}
      </Button>
      <p className="t11 text-subtle">{copy.hint}</p>
    </section>
  );
}
