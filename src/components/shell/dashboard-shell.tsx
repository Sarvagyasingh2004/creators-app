"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { frameQuirks } from "@/lib/frame-quirks";
import { useHydrated, useStore } from "@/lib/store";
import { CallNotice } from "./call-notice";
import { LobbyDialog } from "./lobby-dialog";
import { Sidebar } from "./sidebar";
import { ToastBar } from "./toast-bar";

/** Sidebar, page, and the layers that can appear on top of any page. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const signedIn = useStore((s) => s.user !== null);
  const lobbyOpen = useStore((s) => s.lobbyOpen);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !signedIn) router.replace("/login");
  }, [hydrated, signedIn, router]);

  useEffect(() => {
    if (frameQuirks().beige) document.documentElement.dataset.palette = "beige";
  }, []);

  if (!hydrated || !signedIn) return <div className="min-h-dvh" aria-busy />;

  return (
    <div className="min-h-dvh lg:pl-[260px]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <span className="flex items-center gap-2 text-[16px]/[24px] font-semibold">
          <span className="size-6 rounded-md bg-ink" /> Creators.app
        </span>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="grid size-10 place-items-center rounded-lg hover:bg-line"
        >
          <svg
            width="18"
            height="14"
            viewBox="0 0 18 14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M1 1h16M1 7h16M1 13h16" />
          </svg>
        </button>
      </header>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="max-w-[1400px]">{children}</main>
      <CallNotice />
      <ToastBar />
      {lobbyOpen && <LobbyDialog />}
    </div>
  );
}
