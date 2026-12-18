"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";

/** Frame C0: what a creator sees before bookings are set up. */
export function IntroPage() {
  const router = useRouter();
  const start = () => router.push("/bookings/availability?setup=1");

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-12 sm:pt-10 sm:pr-10 sm:pl-[46px]">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px]/[36px] font-semibold text-ink">Bookings</h1>
        <p className="t14 text-muted">Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:h-[404px] sm:px-14 sm:py-[54.5px]">
        <div className="relative z-10 flex max-w-[582px] flex-col items-start gap-[18px]">
          <p className="t12 font-semibold tracking-[2px] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
          <h2 className="text-[28px]/[36px] font-semibold sm:text-[38px]/[46px]">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="max-w-[520px] text-[16px]/[25px] text-night-text">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours
            and prices — and approve every request.
          </p>
          <button
            type="button"
            onClick={start}
            className="t15 flex items-center gap-2 rounded-xl bg-white px-[22px] py-3.5 font-semibold text-ink hover:bg-surface"
          >
            Set up bookings
            <Icon name="ArrowUpRight" />
          </button>
          <p className="t13 text-[#9695a0]">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div
          aria-hidden
          className="absolute top-[52px] right-0 hidden min-[1400px]:right-14 h-[300px] w-[360px] xl:block"
        >
          <Ring size={420} x={20} y={-60} opacity={0.07} />
          <Ring size={300} x={80} y={0} opacity={0.09} />
          <Ring size={180} x={140} y={60} opacity={0.12} />
          <div className="absolute top-[77px] left-[37px] flex w-[260px] rotate-3 flex-col gap-2.5 rounded-[14px] bg-white p-4 text-body shadow-[0_8px_24px_rgb(0_0_0/0.25)]">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-surface text-[9px] font-semibold">
                P
              </span>
              <div className="flex-1">
                <p className="t13 font-semibold text-ink">Priya Sharma</p>
                <p className="t11 mt-px whitespace-nowrap text-muted">Video · 30 min · Thu 4:00 PM</p>
              </div>
              <span className="t13 font-semibold text-ink">₹1,500</span>
            </div>
            <div className="grid grid-cols-2 items-start gap-1.5">
              <span className="t13 rounded-[10px] border border-line py-2 text-center font-semibold text-ink">
                Decline
              </span>
              <span className="t13 rounded-[10px] bg-ink py-2 text-center font-semibold text-white">
                Accept
              </span>
            </div>
          </div>
          <span className="t11 absolute top-[210px] left-[150px] flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 font-semibold text-ink shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
            <Icon name="Handshake" size={12} />
            Nike wants a collab call
          </span>
        </div>
      </section>

      <section className="rounded-[20px] border border-line" aria-labelledby="get-started">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-7 py-[18px]">
          <h2 id="get-started" className="t12 mr-auto font-semibold tracking-[1.6px] text-muted">
            GET STARTED · 2 STEPS + 2 s OPTIONAL
          </h2>
          <span aria-hidden className="flex gap-1">
            <i className="h-1 w-7 rounded-full bg-line" />
            <i className="h-1 w-7 rounded-full bg-line" />
          </span>
          <span className="t12 font-medium text-muted">0 of 2 done</span>
        </div>
        <ol className="grid md:grid-cols-2">
          <li className="flex flex-col items-start gap-2.5 border-b border-line pt-6 pr-4 pb-7 pl-7 md:border-r md:border-b-0">
            <StepNumber>1</StepNumber>
            <h3 className="text-[17px]/[22px] font-semibold text-ink">Set your hours &amp; prices</h3>
            <p className="text-[14px]/[21px] text-muted">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <Button size="sm" icon="Calendar" className="mt-3.5" onClick={start}>
              Set hours &amp; prices
            </Button>
          </li>
          <li className="flex flex-col items-start gap-2.5 px-7 pt-6 pb-7">
            <StepNumber>2</StepNumber>
            <h3 className="flex items-center gap-2 text-[17px]/[22px] font-semibold text-ink">
              Let AI take brand calls <Chip>Optional</Chip>
            </h3>
            <p className="text-[14px]/[21px] text-muted">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}

const StepNumber = ({ children }: { children: React.ReactNode }) => (
  <span className="t13 grid size-[30px] place-items-center rounded-lg bg-surface font-semibold">
    {children}
  </span>
);

const Ring = ({ size, x, y, opacity }: { size: number; x: number; y: number; opacity: number }) => (
  <span
    className="absolute rounded-full border-[1.5px]"
    style={{ width: size, height: size, left: x, top: y, borderColor: `rgb(255 255 255 / ${opacity})` }}
  />
);
