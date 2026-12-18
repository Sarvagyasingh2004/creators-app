"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { User } from "@/lib/types";
import { Icon } from "@/components/ui/icon";

/* The fan website is a 1440px page that Figma shows at 54.93%. It is written
   here at its real size and scaled down, so the numbers stay whole. */
const WIDTH = 1440;
const SCALE = 0.5493;

const HIGHLIGHTS = ["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"];
const PLANS = [
  { name: "Community", price: "₹199", perk: "Community posts & Lives", gap: "mt-2" },
  { name: "Inner Circle", price: "₹599", perk: "Everything + 1:1 access", gap: "mt-[5px]" },
];

export function SitePreview({ accent, font, owner }: { accent: string; font: string; owner: User | null }) {
  const name = owner ? `${owner.firstName} ${owner.lastName}` : "Maya Chen";
  const handle = owner?.username ?? "mayachen";

  // A transform doesn't change how much room an element takes, so the wrapper
  // needs the scaled height. (CSS zoom would do both, but Safari lays it out differently.)
  const page = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setHeight(entry.target.clientHeight * SCALE));
    observer.observe(page.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div data-site-preview className="overflow-clip" style={{ width: WIDTH * SCALE, height }}>
      <div
        ref={page}
        className="origin-top-left text-[16px]/[21px]"
        style={
          {
            width: WIDTH,
            transform: `scale(${SCALE})`,
            fontFamily: font,
            "--accent": accent,
          } as React.CSSProperties
        }
      >
        <header className="sticky top-0 z-10 flex h-[72px] items-center border-b border-line bg-white px-10 font-semibold">
          <span className="relative bottom-[3px] mr-8 after:absolute after:-bottom-[5px] after:left-0 after:h-0.5 after:w-full after:bg-body">
            Home
          </span>
          <span className="relative bottom-[3px] text-muted">Exclusive</span>
          <span className="mt-2 ml-auto">Log In</span>
          <Cta className="mt-[9px] mr-4 ml-6 px-6">Join</Cta>
          <span className="grid size-9 place-items-center rounded-full bg-[#fafaf8]">
            <Icon name="PaperPlaneTilt" />
          </span>
        </header>

        <div className="flex items-start gap-[23px] px-20 pt-[50px]">
          {/* Profile */}
          <div className="w-96 shrink-0">
            <section className="overflow-hidden rounded-t-3xl rounded-b-2xl bg-sand pb-px">
              {/* eslint-disable-next-line @next/next/no-img-element -- static preview art */}
              <img src="/images/cover.jpg" alt="" className="h-[400px] w-full rounded-3xl object-cover" />
              <div className="-mt-[53px] flex flex-col items-center px-[22px]">
                {/* eslint-disable-next-line @next/next/no-img-element -- static preview art */}
                <img
                  src={owner?.photo ?? "/images/creator.jpg"}
                  alt=""
                  className="size-[108px] rounded-full border-4 object-cover"
                  style={{ borderColor: "var(--accent)" }}
                />
                <p className="mt-1.5 flex items-center gap-1.5 text-[22px]/[29px] font-semibold">
                  {name}
                  <Icon name="SealCheck" size={19} />
                </p>
                <p className="mt-[15px] text-center text-[14px]/[18px] text-muted">
                  Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&rsquo;s helping me
                  build a life that feels good, one mindful step at a time{" "}
                  <b className="font-semibold" style={{ color: "var(--accent)" }}>
                    see more
                  </b>
                </p>
                <div className="mt-[15px] flex w-full gap-2.5">
                  <Cta className="flex-1">Send Enquiry</Cta>
                  <span className="flex h-12 flex-1 items-center justify-center gap-[5px] rounded-xl border border-line bg-white font-semibold">
                    Connect <Icon name="CaretDown" size={14} className="mt-1.5" />
                  </span>
                </div>
              </div>
            </section>

            <section className="mt-[22px] flex flex-col gap-[18px] overflow-hidden rounded-2xl bg-sand p-3">
              <h3 className="text-[18px]/[24px] font-semibold">Highlights</h3>
              <div className="flex gap-2">
                {HIGHLIGHTS.map((item) => (
                  <div
                    key={item}
                    className="w-[60px] shrink-0 text-center text-[10px]/[13px] font-medium text-muted"
                  >
                    <Placeholder className="mb-1.5 size-[60px] rounded-xl" />
                    {item}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Posts */}
          <div className="flex w-[550px] shrink-0 flex-col gap-3.5">
            <div className="flex gap-2.5 text-[14px]/[18px] font-semibold">
              <span className="w-[50px] rounded-[18px] border border-body bg-body py-[9px] text-center text-white">
                All
              </span>
              <span className="w-[131px] rounded-[18px] border border-line py-[9px] text-center text-muted">
                Members Only
              </span>
              <span className="w-[76px] rounded-[18px] border border-line py-[9px] text-center text-muted">
                Public
              </span>
            </div>
            <p className="text-[15px]/[20px] font-semibold">Recent</p>

            <Post
              pinned
              when={
                <span className="flex items-center gap-2">
                  <b className="flex items-center gap-1 font-semibold">
                    <Icon name="PushPin" size={13} /> Pinned
                  </b>
                  1h ago
                </span>
              }
              text="Sunday market haul + what’s in my studio bag this week"
            >
              <Grid tiles={4} more="+3" />
            </Post>
            <Post when="2h ago">
              <p className="leading-5 font-medium">
                Three things I wish someone told me before my first year of teaching yoga: your body will not
                look like your students&rsquo; bodies, rest is a practice not a reward, and the…
              </p>
              <b className="mt-[9px] block text-[13px]/[17px] font-semibold text-ink">see more</b>
            </Post>
            <Post when="5h ago" text="Studio shoot">
              <Grid tiles={2} />
            </Post>
            <Post when="18h ago" text="Quick tip: reset your breath before a hard set">
              <div className="relative mx-auto grid h-[440px] w-[248px] place-items-center rounded-2xl bg-[#242429]">
                <span className="grid size-[52px] place-items-center rounded-full bg-white/90">
                  <Icon name="Play" size={18} />
                </span>
                <Tag className="absolute right-2.5 bottom-2.5">0:48</Tag>
              </div>
            </Post>
            <Post
              when="20h ago"
              badge={<Badge className="bg-[#e6ecff] text-[#3753ca]">New Post</Badge>}
              text="“Zone 2 cardio this week — who’s in?”"
            />
            <Post
              when="2 days ago"
              badge={
                <Badge className="bg-[#fce9e9] text-[#9c2227]">
                  <Icon name="Lock" size={11} /> PPV
                </Badge>
              }
              text="Full studio walkthrough + gear list (members bonus cut)"
            >
              <div className="relative grid h-[309px] place-items-center rounded-2xl bg-[#17171a] text-white">
                <span className="flex flex-col items-center gap-3">
                  <Icon name="Lock" size={24} />
                  <Unlock />
                </span>
                <Tag className="absolute top-4 left-4">16:9</Tag>
                <Tag className="absolute right-4 bottom-4">0:32</Tag>
              </div>
            </Post>
            <Post when="2d ago" text="Which workout style should I cover next week?">
              <div className="flex flex-col gap-2.5">
                <PollOption label="HIIT" share={62} bar={65.4} />
                <PollOption label="Yoga Flow" share={38} bar={40.1} />
              </div>
            </Post>
            <Post
              when="4 days ago"
              badge={<Badge className="bg-[#fcf2e0] text-[#8a5b0a]">Members</Badge>}
              text="Behind the scenes prepping for next month’s workshop"
            >
              <Grid tiles={4} locked />
            </Post>
            <Post when="4d ago" text="Voice note: staying consistent when motivation dips">
              <div className="flex h-[60px] items-center gap-4 rounded-[14px] bg-[#f0eeeb] px-[11px]">
                <span className="grid size-[38px] place-items-center rounded-full bg-body text-white">
                  <Icon name="Play" size={14} />
                </span>
                <span className="flex flex-1 items-center gap-[5px]">
                  {Array.from({ length: 34 }, (_, i) => (
                    <span
                      key={i}
                      className="w-[3px] rounded-full bg-faint"
                      style={{ height: Math.round(6 + 22 * Math.abs(Math.sin(i * 0.63 + 0.2))) }}
                    />
                  ))}
                </span>
                <span className="text-[13px] font-semibold text-muted">1:12</span>
              </div>
            </Post>
            <Post when="6d ago" text="Morning routine flatlay">
              {/* eslint-disable-next-line @next/next/no-img-element -- static preview art */}
              <img
                src="/images/t2.jpg"
                alt=""
                loading="lazy"
                className="h-[280px] w-full rounded-2xl object-cover"
              />
            </Post>
          </div>

          {/* Events and plans */}
          <div className="w-[300px] shrink-0">
            <section
              className="relative flex h-[280px] flex-col items-start overflow-hidden rounded-3xl p-5 text-white"
              style={{ background: "linear-gradient(135deg, var(--accent) 5%, #17171c 92%)" }}
            >
              <span className="absolute -top-20 left-40 size-[220px] rounded-full bg-white/8" aria-hidden />
              <span className="flex items-center gap-1.5 rounded-lg bg-white/16 px-2.5 py-[5px] text-[11px]/[14px] font-semibold">
                <i className="size-1.5 rounded-full bg-[#f66]" /> UPCOMING EVENT
              </span>
              <p className="mt-auto text-[20px]/[26px] font-semibold">
                Live Q&amp;A: Building a<br />
                Slow Morning Routine
              </p>
              <p className="mt-0.5 text-[13px]/[17px] text-white/75">Sun, Aug 24 · 7:00 PM</p>
              <span className="mt-[3px] rounded-[10px] bg-white px-4 py-[9px] text-[13px]/[16px] font-semibold text-body">
                Set Reminder
              </span>
            </section>
            <div className="mt-2 flex justify-center gap-1.5" aria-hidden>
              <i className="h-1.5 w-4 rounded-full bg-body" />
              <i className="size-1.5 rounded-full bg-line" />
              <i className="size-1.5 rounded-full bg-line" />
            </div>

            <div className="mt-[25px] flex items-center justify-between font-semibold">
              <span className="text-[18px]/[24px]">Subscriptions</span>
              <span className="text-[13px] text-ink">View all ›</span>
            </div>
            {PLANS.map((plan) => (
              <section key={plan.name} className="mt-[13px] rounded-2xl border border-line bg-sand p-5">
                <h3 className="font-semibold">{plan.name}</h3>
                <p className="mt-[5px] flex items-baseline gap-0.5 text-[13px]/[17px] text-faint">
                  <b className="text-[22px]/[29px] font-semibold text-body">{plan.price}</b>/mo
                </p>
                <p className={cx("text-[13px]/[17px] text-muted", plan.gap)}>{plan.perk}</p>
                <Cta className={cx("w-full", plan.gap)}>Subscribe</Cta>
              </section>
            ))}
          </div>
        </div>

        <footer className="mt-[74px] border-t border-line px-20 py-8 text-[14px]/[18px]">
          <div className="flex items-center gap-6 border-b border-[#f0eeeb] pb-6 font-semibold">
            <span className="mr-auto flex items-center gap-2 text-muted">
              <Icon name="Lightning" /> Powered by Creator-O
            </span>
            {["instagram", "youtube", "tiktok"].map((social) => (
              // eslint-disable-next-line @next/next/no-img-element -- 2 KB local SVGs
              <img key={social} src={`/icons/${social}.svg`} alt="" className="size-5" />
            ))}
            2.4K Subscribers
          </div>
          <div className="flex items-center justify-between pt-[18px]">
            <span className="text-[13px] text-faint">
              © 2026 {name} · creators.app/{handle}
            </span>
            <span className="rounded-[10px] border border-line bg-sand px-5 py-[11px] font-semibold">
              Create your own website
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Cta({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cx(
        "flex h-[49px] items-center justify-center rounded-lg font-semibold text-white",
        className,
      )}
      style={{ background: "var(--accent)" }}
    >
      {children}
    </span>
  );
}

function Post({
  when,
  pinned,
  badge,
  text,
  children,
}: {
  when: React.ReactNode;
  pinned?: boolean;
  badge?: React.ReactNode;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="border-b border-[#f0eeeb] pb-[23px]">
      <div
        className={cx(
          "flex items-center justify-between text-[13px]/[20px] text-faint",
          pinned ? "mb-3" : "mb-2",
        )}
      >
        {when}
        {badge}
      </div>
      {children}
      {text && (
        <p className={cx("leading-5 font-medium", children ? (pinned ? "mt-3" : "mt-4") : undefined)}>
          {text}
        </p>
      )}
    </article>
  );
}

function Tile({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className={cx("relative grid place-items-center bg-[#d0cecb]", className)}>
      <Icon name="Image" size={22} />
      {children}
    </div>
  );
}

function Grid({ tiles, more, locked }: { tiles: 2 | 4; more?: string; locked?: boolean }) {
  return (
    <div
      className={cx(
        "relative grid h-[340px] grid-rows-2 gap-[3px] overflow-hidden rounded-2xl",
        tiles === 4 ? "grid-cols-[319px_1fr_1fr]" : "grid-cols-[319px_1fr]",
      )}
    >
      <Tile className="row-span-2" />
      {Array.from({ length: tiles }, (_, i) => (
        <Tile key={i}>
          {more && i === tiles - 1 && (
            <span className="absolute inset-0 grid place-items-center bg-black/60 text-[24px] font-semibold text-white">
              {more}
            </span>
          )}
        </Tile>
      ))}
      {locked && (
        <span className="absolute inset-0 grid grid-cols-[319px_1fr] place-items-center bg-black/42">
          <Unlock icon />
        </span>
      )}
    </div>
  );
}

const Unlock = ({ icon }: { icon?: boolean }) => (
  <span className="flex items-center gap-1.5 rounded-[10px] bg-white px-4 py-2.5 text-[14px]/[18px] font-semibold text-body">
    {icon && <Icon name="Lock" size={14} />}
    Unlock · ₹99
  </span>
);

const Badge = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <span
    className={cx(
      "flex items-center gap-1 rounded-[7px] px-[9px] py-1 text-[11px]/[14px] font-semibold",
      className,
    )}
  >
    {children}
  </span>
);

const Tag = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <span
    className={cx(
      "rounded-[7px] bg-black/55 px-[9px] py-1 text-[12px]/[16px] font-semibold text-white",
      className,
    )}
  >
    {children}
  </span>
);

const PollOption = ({ label, share, bar }: { label: string; share: number; bar: number }) => (
  <div className="relative flex h-10 items-center justify-between overflow-hidden rounded-[10px] bg-[#f0eeeb] px-3.5 text-[14px] font-medium">
    <span
      className="absolute inset-y-0 left-0 opacity-14"
      style={{ width: `${bar}%`, background: "var(--accent)" }}
    />
    <span className="relative">{label}</span>
    <span className="relative text-[13px] font-semibold text-muted">{share}%</span>
  </div>
);

const Placeholder = ({ className }: { className?: string }) => (
  <div className={className} style={{ background: "url(/images/placeholder.png) center / cover" }} />
);
