"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/cx";
import { ACCOUNT } from "@/lib/data";
import { frameQuirks } from "@/lib/frame-quirks";
import { useStore } from "@/lib/store";
import { Icon, type IconName } from "@/components/ui/icon";
import { useDismiss } from "@/components/ui/popover";
import { GuardedLink } from "./guarded-link";

type Item = { label: string; href: string; icon: IconName; badge?: number };

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", href: "/home", icon: "House" },
      { label: "Bookings", href: "/bookings", icon: "Calendar" },
      { label: "Messages", href: "/messages", icon: "ChatCircleDots" },
      { label: "Analytics", href: "/analytics", icon: "ChartBar" },
    ],
  },
  {
    title: "MAIN",
    items: [
      { label: "Brands & Work", href: "/brands", icon: "Handshake", badge: 3 },
      { label: "DM Automation", href: "/automation", icon: "Lightning" },
      { label: "Scheduling Posts", href: "/posts", icon: "Images" },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Wallet & Earnings", href: "/wallet", icon: "Wallet" },
      { label: "Learn & Earn", href: "/learn", icon: "BookOpen" },
    ],
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const user = useStore((s) => s.user)!;
  const [quirks] = useState(frameQuirks);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-ink/45 lg:hidden"
        />
      )}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-[266px] flex-col gap-5 overflow-y-auto border border-[#c0bebc] bg-sidebar px-5 py-6 transition-transform duration-200 [scrollbar-width:none] lg:visible lg:translate-x-0",
          open ? "translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="flex items-center gap-2 text-[16px]/[24px] font-semibold">
          <span className="size-6 rounded-md bg-ink" />
          Creators.app
        </div>

        <div>
          <p className="t12 pt-1 pb-1.5 text-faint">YOUR WEBSITE</p>
          <GuardedLink
            href="/website"
            className="mt-2 flex h-14 items-center gap-2.5 rounded-xl border border-sidebar-line bg-sidebar-card pr-3 pl-[11px] font-manrope hover:border-subtle"
          >
            <Monogram>{`${user.firstName[0]}${user.lastName[0] ?? ""}`.toUpperCase()}</Monogram>
            <span className="min-w-0 flex-1 truncate text-[13px]/[18px] font-medium">
              creators.app/{user.username}
            </span>
            <Icon name="CaretRight" />
          </GuardedLink>
        </div>

        <nav aria-label="Dashboard" className="flex flex-col gap-5">
          {GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-0.5">
              <p className="t12 px-2.5 pt-1 pb-1.5 text-faint">{group.title}</p>
              {group.items
                .filter((item) => !quirks.hide?.includes(item.href))
                .map((item) => {
                  const active = (quirks.active ?? pathname).startsWith(item.href);
                  return (
                    <GuardedLink
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "flex items-center gap-2.5 rounded-lg px-2.5 text-[16px]/[24px] transition-colors",
                        active
                          ? quirks.beige
                            ? "h-[42px] bg-[#f0eeeb]"
                            : "h-11 border border-line bg-white"
                          : "h-[42px] hover:bg-white/70",
                      )}
                    >
                      <Icon name={item.icon} />
                      {item.label}
                      {item.badge && (
                        <span className="t12 ml-auto grid size-[18px] place-items-center rounded-full bg-badge text-white">
                          {item.badge}
                        </span>
                      )}
                    </GuardedLink>
                  );
                })}
            </div>
          ))}
        </nav>

        <AccountBlock />
      </aside>
    </>
  );
}

function AccountBlock() {
  const router = useRouter();
  const user = useStore((s) => s.user)!;
  const signOut = useStore((s) => s.signOut);
  const [open, setOpen] = useState(false);
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false));

  // The design shows Karina's account on Aanya's dashboard; new creators see their own.
  const account =
    user.username === "aanya"
      ? ACCOUNT
      : {
          name: `${user.firstName} ${user.lastName}`,
          email: user.contact,
          initials: `${user.firstName[0]}${user.lastName[0] ?? ""}`.toUpperCase(),
        };

  return (
    <div ref={ref} className="relative mt-auto font-manrope">
      {open && (
        <button
          type="button"
          onClick={() => {
            signOut();
            router.push("/login");
          }}
          className="animate-rise t13 absolute inset-x-0 bottom-[calc(100%+6px)] rounded-[10px] border border-line bg-white px-3 py-2.5 text-left font-medium shadow-menu hover:bg-surface"
        >
          Sign out
        </button>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Account: ${account.name}`}
        className="flex h-[63px] w-full items-center rounded-xl border border-sidebar-line bg-sidebar-card px-2.5 text-left hover:border-subtle"
      >
        <Monogram>{account.initials}</Monogram>
        <span className="ml-3 w-[130px]">
          <span className="block h-6 truncate text-[14px]/[19px] font-semibold">{account.name}</span>
          <span
            title={account.email}
            className="block h-4 overflow-hidden text-[11px]/[15px] break-all text-faint"
          >
            {account.email}
          </span>
        </span>
        <span className="ml-auto flex flex-col gap-px">
          <Icon name="CaretDown" className="rotate-180" />
          <Icon name="CaretDown" />
        </span>
      </button>
    </div>
  );
}

const Monogram = ({ children }: { children: React.ReactNode }) => (
  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-[12px]/[16px] font-semibold tracking-[0.01em] text-white">
    {children}
  </span>
);
