"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { useHydrated, useStore } from "@/lib/store";
import { Icon } from "@/components/ui/icon";
import { SitePreview } from "./site-preview";

const COLORS = [
  { name: "Purple", value: "#592eff" },
  { name: "Charcoal", value: "#000100" },
  { name: "Orange", value: "#ff4d00" },
  { name: "Red", value: "#e9281f" },
];

const FONTS = [
  { name: "Geist", family: '"Geist Variable"' },
  { name: "Figtree", family: '"Figtree Variable"' },
  { name: "DM Sans", family: '"DM Sans Variable"' },
  { name: "Urbanist", family: '"Urbanist Variable"' },
];

const PERKS = [
  { icon: "Image", text: "Post exclusive content for your subscribers" },
  { icon: "CreditCard", text: "Sell memberships & one-off unlocks" },
  { icon: "LinkSimple", text: "Replace every other bio link with this one" },
] as const;

/** Frame 3g: live preview on the left, colour and font on the right. */
export function WebsiteBuilder() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useStore((s) => s.user);
  const [color, setColor] = useState(COLORS[0]);
  const [font, setFont] = useState(FONTS[0]);

  // The design shows a sample creator; someone who just signed up sees themselves.
  const owner = hydrated && user?.isNew ? user : null;
  const username = (hydrated && user?.username) || "aanya";
  const finish = () => router.push("/bookings");

  return (
    <main className="mx-auto max-w-[1440px] px-4 pt-10 pb-16 font-inter lg:px-12">
      <h1 className="text-center text-[26px]/[32px] font-bold sm:text-[30px]/[36px]">
        Here&apos;s your website
      </h1>
      <p className="mt-1 text-center text-[15px]/[18px] text-muted">
        Preview and customize the look — you can always change this later.
      </p>

      <div className="mt-[42px] grid gap-6 xl:grid-cols-[800px_minmax(0,512px)] xl:gap-[23px]">
        <PreviewFrame address={`creators.app/${username}`}>
          <SitePreview accent={color.value} font={font.family} owner={owner} />
        </PreviewFrame>

        <div className="flex flex-col gap-[13px] xl:mt-1">
          <section className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-6 shadow-profile sm:p-7 xl:h-[574px]">
            <h2 className="text-[20px]/[24px] font-bold">Make it yours</h2>
            <p className="text-[13px]/[16px] text-muted">
              Pick a look for your site. You can change this anytime.
            </p>

            <fieldset>
              <legend className="mb-6 text-[13px]/[16px] font-medium text-muted">Color</legend>
              <div className="flex gap-4">
                {COLORS.map((option) => (
                  <label key={option.name} className="flex w-12 cursor-pointer flex-col items-center gap-1.5">
                    <input
                      type="radio"
                      name="color"
                      checked={option === color}
                      onChange={() => setColor(option)}
                      className="peer sr-only"
                    />
                    <span
                      className={cx(
                        "grid size-12 place-items-center rounded-full border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
                        option === color ? "border-[#17171c]" : "border-transparent",
                      )}
                    >
                      <span className="size-9 rounded-full" style={{ background: option.value }} />
                    </span>
                    <span className="text-[11px]/[13px] text-faint">{option.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-6 text-[13px]/[16px] font-medium text-muted">Font</legend>
              <div className="flex flex-col gap-2.5">
                {FONTS.map((option) => (
                  <label
                    key={option.name}
                    className={cx(
                      "flex h-11 cursor-pointer items-center gap-3 rounded-[10px] border bg-sand px-3.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                      option === font
                        ? "h-[46px]! border-[1.5px] border-[#17171c]"
                        : "border-line hover:border-subtle",
                    )}
                  >
                    <input
                      type="radio"
                      name="font"
                      checked={option === font}
                      onChange={() => setFont(option)}
                      className="sr-only"
                    />
                    <span aria-hidden className="text-[18px]/[22px]" style={{ fontFamily: option.family }}>
                      Aa
                    </span>
                    <span className="text-[13px]/[16px]">{option.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <ul className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-6 shadow-profile sm:p-7 xl:h-[172px]">
            {PERKS.map((perk) => (
              <li key={perk.text} className="flex items-center gap-3 text-[16px]/[19px] text-muted">
                <Icon name={perk.icon} size={19} />
                {perk.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-[42px] flex flex-col gap-[17px] sm:flex-row">
        <button
          type="button"
          onClick={finish}
          style={{ background: color.value }}
          className={cx(
            "h-16 rounded-lg px-5 text-[16px]/[19px] font-medium transition-opacity hover:opacity-90 sm:w-[278px]",
            // The design keeps the dark label on purple; on black it needs to flip.
            color.name === "Charcoal" ? "text-white" : "text-body",
          )}
        >
          Complete Building the Website
        </button>
        <button
          type="button"
          onClick={finish}
          className="h-16 rounded-lg border border-line bg-[#fafaf8] px-6 text-[16px]/[19px] hover:bg-sand sm:w-[217px]"
        >
          Skip to Dashboard
        </button>
      </div>
    </main>
  );
}

/** Browser chrome with the custom scrollbar from the design. */
function PreviewFrame({ address, children }: { address: string; children: React.ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  return (
    <section
      aria-label="Website preview"
      className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)] xl:h-[763px]"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 bg-sand pl-4">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2 rounded-full bg-[#d1d1d1]" />
        ))}
        <span className="rounded-full bg-white px-3 py-[5px] text-[12px]/[15px] text-faint">
          {address}
        </span>
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="Scrollable website preview"
          onScroll={(e) => {
            const el = e.currentTarget;
            setProgress(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight));
          }}
          className="h-full overflow-auto [scrollbar-width:none]"
        >
          {children}
        </div>
        <div aria-hidden className="absolute inset-y-0 right-0 hidden w-2 bg-[#d9d9d9] xl:block">
          <span
            className="absolute right-0 h-[51px] w-[7px] rounded-full bg-[#8a8a94]"
            style={{ top: `calc(5px + ${progress} * (100% - 61px))` }}
          />
        </div>
      </div>
    </section>
  );
}
