"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { TIMEZONES, WEEKLY_HOURS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { DAYS, type Availability, type WeeklyHours } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SelectMenu } from "@/components/ui/select-menu";
import { FloatingBookingLink } from "@/components/bookings/booking-link";
import { GuardedLink } from "@/components/shell/guarded-link";
import { PricingTab } from "./pricing-tab";
import { BarterCard, BookingRulesCard, UnavailableDaysCard } from "./side-cards";
import { UnavailableDaysDialog } from "./unavailable-days-dialog";
import { UnsavedDialog } from "./unsaved-dialog";
import { WeeklyHoursCard, type HoursPreset } from "./weekly-hours-card";

type Tab = "availability" | "pricing";

type Preset = HoursPreset & {
  /** Show the Availability / Pricing tabs (frames C27, C41, C42). */
  tabs?: boolean;
  barter?: boolean;
  dirty?: boolean;
  saving?: boolean;
  saved?: boolean;
  hours?: WeeklyHours;
  dialog?: "leave" | "switch" | "unavailable";
};

const at = (start: number, end: number) => ({ start: start * 60, end: end * 60 });
/** Hours as drawn in the saving and unsaved frames. */
const EDITED: WeeklyHours = {
  ...WEEKLY_HOURS,
  Wednesday: { enabled: true, blocks: [at(10, 14)] },
  Thursday: { enabled: true, blocks: [at(11, 13)] },
};
/** Monday's hours copied to the other weekdays. */
const COPIED = Object.fromEntries(
  DAYS.map((day) => [day, DAYS.indexOf(day) < 5 ? WEEKLY_HOURS.Monday : WEEKLY_HOURS[day]]),
) as WeeklyHours;

const PRESETS: Record<string, Preset> = {
  C5: { barter: true },
  C25: { dirty: true, adding: "Monday" },
  C26: { dirty: true, copying: "Monday" },
  C26b: { dirty: true, copying: "Tuesday", hours: COPIED },
  C40: { saving: true, hours: EDITED },
  C40b: { saved: true, hours: EDITED },
  C41: { tabs: true, dirty: true, hours: EDITED, dialog: "leave" },
  C42: { tabs: true, dirty: true, hours: EDITED, dialog: "switch" },
  C27: { tabs: true, dirty: true, dialog: "unavailable" },
};

const SAVED_MESSAGE = "Availability saved · Your booked calls stay as they are";

export function AvailabilityPage() {
  const params = useSearchParams();
  const screen = params.get("screen");
  const firstTime = params.has("setup");
  // First-time setup is the simple version (C5); later visits get the tabs.
  const preset = PRESETS[screen ?? ""] ?? (firstTime ? { barter: true } : { tabs: true });
  return <Editor key={screen ?? String(firstTime)} preset={preset} firstTime={firstTime} />;
}

function Editor({ preset, firstTime }: { preset: Preset; firstTime: boolean }) {
  const router = useRouter();
  const saved = useStore((s) => s.availability);
  const pendingHref = useStore((s) => s.pendingHref);
  const toast = useStore((s) => s.toast);
  const { saveAvailability, showToast } = useStore.getState();

  const [draft, setDraft] = useState<Availability>(() => ({ ...saved, hours: preset.hours ?? saved.hours }));
  const [dirty, setDirty] = useState(preset.dirty ?? false);
  /** What was edited last, so the unsaved dialog can say it (dev note on C41/C42). */
  const [lastEdit, setLastEdit] = useState("weekly hours");
  const [saving, setSaving] = useState(preset.saving ?? false);
  const onPage = useRef(true);
  const [tab, setTab] = useState<Tab>("availability");
  const [switching, setSwitching] = useState(preset.dialog === "switch");
  const [picking, setPicking] = useState(preset.dialog === "unavailable");

  function edit(change: Partial<Availability>, what: string) {
    setDraft((current) => ({ ...current, ...change }));
    setLastEdit(what);
    setDirty(true);
  }

  // Let links and the browser tab know there is something to lose.
  useEffect(() => {
    useStore.setState({ dirty });
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();

    // The browser's Back button: an extra history entry catches the first press,
    // so the same dialog can open instead of losing the edits.
    const hold = () => window.history.pushState(null, "", window.location.href);
    const onBack = () => {
      hold();
      useStore.setState({ pendingHref: "/bookings" });
    };
    hold();
    window.addEventListener("beforeunload", warn);
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("popstate", onBack);
    };
  }, [dirty]);

  useEffect(() => {
    if (preset.dialog === "leave") useStore.setState({ pendingHref: "/bookings" });
    if (preset.saved) showToast({ tone: "saved", message: SAVED_MESSAGE });
    onPage.current = true;
    return () => {
      onPage.current = false;
      useStore.setState({ dirty: false, pendingHref: null });
    };
  }, [preset, showToast]);

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    if (!onPage.current) return;
    saveAvailability(draft);
    setSaving(false);
    setDirty(false);
    showToast({ tone: "saved", message: SAVED_MESSAGE });
    // First-time setup ends on the bookings page, where requests now come in.
    if (firstTime) router.push("/bookings");
  }

  function discard() {
    setDraft(saved);
    setDirty(false);
  }

  function leave() {
    const href = useStore.getState().pendingHref ?? "/bookings";
    useStore.setState({ dirty: false, pendingHref: null });
    router.push(href);
  }

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-28 sm:px-10 sm:pt-7">
      <GuardedLink
        href="/bookings"
        className="tap t13 flex items-center gap-1.5 self-start font-medium text-muted hover:text-ink"
      >
        <Icon name="ArrowLeft" size={14} />
        Bookings
      </GuardedLink>

      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1.5">
          <h1 className="text-[24px]/[31px] font-semibold text-ink">
            {preset.tabs ? "Availability & pricing" : "Availability"}
          </h1>
          <p className="t14 text-muted">Set when people can book you, and what your calls cost.</p>
        </div>
        {tab === "availability" && (
          <div className="flex flex-wrap items-center gap-3">
            <SelectMenu
              label="Timezone"
              value={draft.timezone}
              options={TIMEZONES.map((zone) => ({ value: zone, label: zone }))}
              onChange={(timezone) => edit({ timezone }, "timezone")}
              leading={<Icon name="Globe" size={14} />}
              caretSize={12}
              className="gap-2 rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-body! hover:bg-surface"
              menuClassName="left-0 top-[calc(100%+6px)] w-[220px]! sm:right-0 sm:left-auto"
            />
            <Button
              onClick={save}
              disabled={!dirty || saving}
              className={cx(saving ? "bg-body!" : "disabled:bg-[#eceae7] disabled:text-[#a09fa8]")}
            >
              {saving ? "Saving…" : "Save availability"}
            </Button>
          </div>
        )}
      </header>

      {preset.tabs && (
        <div
          role="tablist"
          aria-label="Availability and pricing"
          className="flex gap-1 self-start rounded-xl border border-line bg-white p-1"
        >
          {(
            [
              { id: "availability", label: "Availability", icon: "Calendar" },
              { id: "pricing", label: "Pricing", icon: "CurrencyCircleDollar" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => (dirty && item.id === "pricing" ? setSwitching(true) : setTab(item.id))}
              className={cx(
                "t14 flex items-center gap-2 rounded-[9px] px-[18px] py-[9px]",
                tab === item.id ? "bg-ink font-semibold text-white" : "font-medium text-muted hover:text-ink",
              )}
            >
              <Icon name={item.icon} size={15} />
              {item.label}
            </button>
          ))}
        </div>
      )}

      {tab === "pricing" ? (
        <PricingTab />
      ) : (
        // Locked while saving, so nothing changes halfway through.
        <div inert={saving} className="flex flex-col gap-6 xl:flex-row xl:items-start">
          <WeeklyHoursCard
            hours={draft.hours}
            onChange={(hours) => edit({ hours }, "weekly hours")}
            preset={preset}
          />
          <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[360px]">
            <UnavailableDaysCard
              ranges={draft.unavailable}
              onAdd={() => setPicking(true)}
              onRemove={(id) =>
                edit({ unavailable: draft.unavailable.filter((r) => r.id !== id) }, "unavailable days")
              }
            />
            <BookingRulesCard rules={draft.rules} onChange={(rules) => edit({ rules }, "booking rules")} />
            {preset.barter && <BarterCard />}
          </div>
        </div>
      )}

      {!toast && <FloatingBookingLink />}

      {picking && (
        <UnavailableDaysDialog
          existing={draft.unavailable}
          sample={preset.dialog === "unavailable"}
          onClose={() => setPicking(false)}
          onAdd={(range) => {
            setPicking(false);
            edit(
              { unavailable: [...draft.unavailable, range].sort((a, b) => a.from.localeCompare(b.from)) },
              "unavailable days",
            );
          }}
        />
      )}
      {pendingHref && (
        <UnsavedDialog
          saveLabel="Save and leave"
          stayLabel="Keep editing"
          onSave={() => {
            saveAvailability(draft);
            showToast({ tone: "saved", message: SAVED_MESSAGE });
            leave();
          }}
          onDiscard={leave}
          onStay={() => useStore.setState({ pendingHref: null })}
        >
          You changed your {lastEdit}. If you leave now, these changes won’t be saved.
        </UnsavedDialog>
      )}
      {switching && (
        <UnsavedDialog
          saveLabel="Save availability"
          stayLabel="Stay on Availability"
          onSave={() => {
            setSwitching(false);
            saveAvailability(draft);
            setDirty(false);
            showToast({ tone: "saved", message: SAVED_MESSAGE });
            setTab("pricing");
          }}
          onDiscard={() => {
            setSwitching(false);
            discard();
            setTab("pricing");
          }}
          onStay={() => setSwitching(false)}
        >
          You changed your {lastEdit}. Save them before you switch to Pricing, or they’ll be lost.
        </UnsavedDialog>
      )}
    </div>
  );
}
