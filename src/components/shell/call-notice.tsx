"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cx } from "@/lib/cx";
import { isScreenMode, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/chip";
import { CloseButton } from "@/components/ui/dialog";

const KIND = { video: "Video", voice: "Voice" };

/**
 * Frames C51 and C51b: the reminder that can appear on any page.
 *
 * There is no real clock behind the demo, so time moves with the visitor:
 * opening Home starts the "10 min" reminder, and "Remind me in 5 min" fast
 * forwards to the moment the call goes live.
 */
export function CallNotice() {
  const pathname = usePathname();
  const notice = useStore((s) => s.notice);
  const phase = useStore((s) => s.phase);
  const call = useStore((s) => s.upcoming[0]);
  const ready = useStore((s) => s.setupDone);

  useEffect(() => {
    if (pathname !== "/home" || phase !== "upcoming" || !call || !ready || isScreenMode()) return;
    const timer = setTimeout(() => useStore.setState({ phase: "soon", notice: "soon" }), 2500);
    return () => clearTimeout(timer);
  }, [pathname, phase, call, ready]);

  if (!notice || !call) return null;
  const live = notice === "live";
  const first = call.name.split(" ")[0];
  const dismiss = () => useStore.setState({ notice: null });

  function remindLater() {
    dismiss();
    setTimeout(() => {
      const { phase, upcoming } = useStore.getState();
      if (phase === "soon" && upcoming.length) useStore.setState({ phase: "live", notice: "live" });
    }, 5000);
  }

  return (
    <section
      key={notice}
      role="alertdialog"
      aria-labelledby="call-notice"
      className="animate-drop fixed top-[68px] right-4 z-40 flex w-[360px] max-w-[calc(100vw-32px)] flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-notice sm:right-6 lg:top-6"
    >
      <div className="flex gap-3">
        <Avatar name={call.name} size={40} />
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <p
            className={cx(
              "t11 flex items-center gap-1.5 font-semibold tracking-[0.4px]",
              live ? "text-live" : "text-muted",
            )}
          >
            {live && <span className="size-2 rounded-full bg-danger" />}
            {live ? "LIVE NOW" : "STARTS IN 10 MIN"}
          </p>
          <h2 id="call-notice" className="t15 font-semibold text-ink">
            {live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}
          </h2>
          <p className="t12 text-muted">
            {call.name} · {KIND[call.kind]} · {call.minutes} min
          </p>
        </div>
        <CloseButton onClick={dismiss} className="mt-[3px] h-fit text-[13px] text-subtle" />
      </div>
      <div className="grid grid-cols-2 items-start gap-2">
        <Button variant="outline" size="sm" onClick={live ? dismiss : remindLater}>
          {live ? "Dismiss" : "Remind me in 5 min"}
        </Button>
        <Button
          variant={live ? "danger" : "primary"}
          size="sm"
          icon="VideoCamera"
          onClick={() => useStore.setState({ notice: null, lobbyOpen: true })}
        >
          {live ? "Join now" : "Open lobby"}
        </Button>
      </div>
    </section>
  );
}
