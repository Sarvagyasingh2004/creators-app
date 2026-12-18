"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";
import { REQUESTS } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { CallPhase } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CountBadge } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { FloatingBookingLink } from "./booking-link";
import { CancelAllBar, ConfirmDialog } from "./cancel-calls";
import { DeclineDialog } from "./decline-dialog";
import { IntroPage } from "./intro-page";
import { CallPanel, HistoryPanel, RequestPanel } from "./panels";
import { RequestCard } from "./request-card";
import { RightColumn } from "./right-column";
import { StatsRow } from "./stats-row";
import { UpcomingList } from "./upcoming-list";

/** Pieces that differ between the booking frames in Figma. */
type Layout = {
  stats: boolean;
  /** Fan photos (C1) or initials (every other frame). */
  photos: boolean;
  /** Brands / Fans switch and "Schedule a brand call" (C23, C36). */
  tabs: boolean;
  /** One line of the fan's message on each card. */
  quotes: boolean;
  /** "Needs your response", "Upcoming this week" and "Earned" cards (C32). */
  summary: boolean;
  linkCard: boolean;
  floatingLink: boolean;
  /** Space between header and content. */
  gap: 24 | 32;
};

const DEFAULT: Layout = {
  stats: true,
  photos: true,
  tabs: false,
  quotes: false,
  summary: false,
  linkCard: false,
  floatingLink: false,
  gap: 32,
};

type Preset = Partial<Layout> & {
  panel?: string;
  declining?: string;
  declined?: string;
  menu?: boolean;
  phase?: CallPhase;
  hideConflict?: boolean;
};

const PRESETS: Record<string, Preset> = {
  C1: {},
  C23: {
    stats: false,
    photos: false,
    tabs: true,
    quotes: true,
    summary: true,
    floatingLink: true,
    gap: 24,
    panel: "priya",
  },
  C32: { photos: false, quotes: true, summary: true, gap: 24, declined: "priya" },
  C36: { stats: false, photos: false, tabs: true, quotes: true, linkCard: true, declining: "priya" },
  C48: { photos: false, phase: "soon", hideConflict: true },
  C49: { stats: false, photos: false, menu: true },
  C50: { photos: false, phase: "live", hideConflict: true },
};

export function BookingsPage() {
  const screen = useSearchParams().get("screen");
  const setupDone = useStore((s) => s.setupDone);
  if (screen === "C0" || !setupDone) return <IntroPage />;
  return <Calls key={screen} preset={PRESETS[screen ?? ""] ?? {}} />;
}

function Calls({ preset }: { preset: Preset }) {
  const router = useRouter();
  const { requests, upcoming, hasDeclined, toast, accept, decline, cancelCall, cancelAll } = useStore();
  const layout: Layout = {
    ...DEFAULT,
    // After a decline the summary cards appear next to the list, as in C32.
    summary: hasDeclined,
    ...preset,
  };

  const [openRequest, setOpenRequest] = useState(preset.panel);
  const [openCall, setOpenCall] = useState<string>();
  const [declining, setDeclining] = useState(preset.declining);
  const [history, setHistory] = useState(false);
  const [cancelBar, setCancelBar] = useState(preset.menu ?? false);
  const [confirming, setConfirming] = useState(false);
  const [audience, setAudience] = useState<"Brands" | "Fans">("Fans");

  useEffect(() => {
    if (preset.phase) useStore.setState({ phase: preset.phase });
    if (preset.declined && useStore.getState().requests.length === REQUESTS.length) {
      decline(preset.declined);
    }
  }, [preset, decline]);

  const request = requests.find((r) => r.id === openRequest);
  const call = upcoming.find((c) => c.id === openCall);
  const toDecline = requests.find((r) => r.id === declining);
  const visible = audience === "Fans" ? requests : [];

  return (
    <div className="flex flex-col px-4 pt-6 pb-28 sm:px-10 sm:pt-8" style={{ gap: layout.gap }}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1.5">
          <h1 className="text-[24px]/[31px] font-semibold text-ink">Bookings</h1>
          <p className="t14 text-muted">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <Button variant="outline" icon="Calendar" onClick={() => router.push("/bookings/availability")}>
          Manage availability &amp; Pricing
        </Button>
        {layout.tabs && (
          <Button icon="Handshake" onClick={() => router.push("/brands")}>
            Schedule a brand call
          </Button>
        )}
      </header>

      {layout.stats && <StatsRow />}

      <div className="flex flex-col gap-6 xl:flex-row">
        <div
          className={cx(
            "flex min-w-0 flex-1 flex-col",
            layout.gap === 32 && layout.stats ? "gap-6" : "gap-5",
          )}
        >
          <div className="flex items-center justify-between">
            {layout.tabs ? (
              <div
                role="tablist"
                aria-label="Who the calls are with"
                className="flex gap-1 rounded-xl border border-line bg-white p-1"
              >
                {(["Brands", "Fans"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={audience === tab}
                    onClick={() => setAudience(tab)}
                    className={cx(
                      "t14 rounded-[9px] px-[18px] py-2",
                      audience === tab
                        ? "bg-ink font-semibold text-white"
                        : "font-medium text-muted hover:text-ink",
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setHistory(true)}
              className={cx(
                "tap flex items-center gap-1 font-medium hover:text-ink",
                layout.photos ? "t14" : "t13",
              )}
            >
              Past calls
              <Icon name="CaretRight" size={12} />
            </button>
          </div>

          <section aria-labelledby="needs-response" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="needs-response" className="t11 font-semibold tracking-[0.6px] text-muted">
                NEEDS YOUR RESPONSE
              </h2>
              <CountBadge>{visible.length}</CountBadge>
              <p className="t12 text-subtle sm:ml-auto">
                Unanswered requests expire after 48h, or 2h before the call
              </p>
            </div>
            {visible.map((item) => (
              <RequestCard
                key={item.id}
                request={preset.hideConflict ? { ...item, otherRequests: 0 } : item}
                showPhoto={layout.photos}
                showQuote={layout.quotes}
                softConflict={layout.photos}
                selected={item.id === openRequest}
                onView={() => setOpenRequest(item.id)}
                onAccept={() => accept(item.id)}
                onDecline={() => setDeclining(item.id)}
              />
            ))}
            {visible.length === 0 && (
              <EmptyCard title={audience === "Fans" ? "You’re all caught up" : "No brand requests right now"}>
                New call requests show up here for you to accept or decline.
              </EmptyCard>
            )}
          </section>

          <section aria-labelledby="upcoming" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <h2 id="upcoming" className="t11 font-semibold tracking-[0.6px] text-muted">
                UPCOMING
              </h2>
              <CountBadge>{upcoming.length}</CountBadge>
            </div>
            {upcoming.length > 0 ? (
              <UpcomingList
                calls={upcoming}
                showPhotos={layout.photos}
                menuOpen={cancelBar}
                onMenu={() => setCancelBar(!cancelBar)}
                onDetails={setOpenCall}
              />
            ) : (
              <EmptyCard title="No upcoming calls">Calls you accept show up here.</EmptyCard>
            )}
          </section>
        </div>

        <RightColumn
          summary={layout.summary}
          linkCard={layout.linkCard}
          needsResponse={requests.length + 2}
        />
      </div>

      {layout.floatingLink && !toast && <FloatingBookingLink />}
      {cancelBar && upcoming.length > 0 && !toast && (
        <CancelAllBar
          onClose={() => setCancelBar(false)}
          onCancelAll={() => setConfirming(true)}
          paused={confirming}
        />
      )}

      {confirming && (
        <ConfirmDialog
          title="Cancel all upcoming calls?"
          action="Cancel all calls"
          dismiss="Keep calls"
          onClose={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            setCancelBar(false);
            cancelAll();
          }}
        >
          {upcoming.length === 1 ? "1 call is" : `${upcoming.length} calls are`} cancelled and everyone gets
          their money back automatically.
        </ConfirmDialog>
      )}
      {request && !toDecline && (
        <RequestPanel
          request={request}
          onClose={() => setOpenRequest(undefined)}
          onAccept={() => {
            setOpenRequest(undefined);
            accept(request.id);
          }}
          onDecline={() => setDeclining(request.id)}
        />
      )}
      {call && (
        <CallPanel
          call={call}
          onClose={() => setOpenCall(undefined)}
          onCancel={() => {
            setOpenCall(undefined);
            cancelCall(call.id);
          }}
        />
      )}
      {history && <HistoryPanel onClose={() => setHistory(false)} />}
      {toDecline && (
        <DeclineDialog
          request={toDecline}
          onClose={() => setDeclining(undefined)}
          onDecline={() => {
            setDeclining(undefined);
            setOpenRequest(undefined);
            decline(toDecline.id);
          }}
        />
      )}
    </div>
  );
}

function EmptyCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[14px] border border-line px-5 py-8 text-center">
      <p className="t14 font-semibold text-ink">{title}</p>
      <p className="t13 mt-1 text-muted">{children}</p>
    </div>
  );
}
