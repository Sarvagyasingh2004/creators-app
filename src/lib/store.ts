"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { AANYA, AVAILABILITY, PRICING, REQUESTS, UPCOMING } from "./data";
import type {
  Availability,
  CallPhase,
  CallRequest,
  Pricing,
  UpcomingCall,
  User,
} from "./types";

/**
 * `?screen=<frame id>` opens one exact Figma frame (see /screens). Those pages
 * run on the untouched sample data and never write to the visitor's saved state.
 */
export const isScreenMode = () =>
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("screen");

const screenMode = isScreenMode();

export type Toast = { id: number; message: string; tone: "refund" | "saved"; undo?: () => void };

type State = {
  user: User | null;
  setupDone: boolean;
  requests: CallRequest[];
  upcoming: UpcomingCall[];
  /** Set once a request was declined; reveals the summary cards (frame C32). */
  hasDeclined: boolean;
  availability: Availability;
  pricing: Pricing;

  /* Not persisted */
  phase: CallPhase;
  notice: "soon" | "live" | null;
  lobbyOpen: boolean;
  toast: Toast | null;
  /** Availability page has edits that are not saved yet. */
  dirty: boolean;
  /** Link the creator clicked while there were unsaved edits. */
  pendingHref: string | null;
};

type Actions = {
  signIn: (user: User) => void;
  signOut: () => void;
  accept: (id: string) => void;
  decline: (id: string) => void;
  cancelCall: (id: string) => void;
  cancelAll: () => void;
  saveAvailability: (availability: Availability) => void;
  showToast: (toast: Omit<Toast, "id">) => void;
};

const byTime = (a: UpcomingCall, b: UpcomingCall) =>
  a.date.localeCompare(b.date) || a.start - b.start;

const memoryStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

let toastId = 0;

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => {
      /** Restore the lists as they were before the action that showed the toast. */
      const undoTo = (before: Partial<State>) => () => set({ ...before, toast: null });

      return {
        user: screenMode ? AANYA : null,
        setupDone: screenMode,
        requests: REQUESTS,
        upcoming: UPCOMING,
        hasDeclined: false,
        availability: AVAILABILITY,
        pricing: PRICING,
        phase: "upcoming",
        notice: null,
        lobbyOpen: false,
        toast: null,
        dirty: false,
        pendingHref: null,

        signIn: (user) =>
          set({
            user,
            // A new creator starts on the first-time intro with a fresh slate.
            setupDone: !user.isNew,
            requests: REQUESTS,
            upcoming: UPCOMING,
            hasDeclined: false,
            availability: AVAILABILITY,
            pricing: PRICING,
            phase: "upcoming",
            notice: null,
            toast: null,
          }),
        signOut: () => set({ user: null, notice: null, toast: null, phase: "upcoming" }),

        accept: (id) => {
          const { requests, upcoming, showToast } = get();
          const request = requests.find((r) => r.id === id);
          if (!request) return;
          const { name, handle, avatar, kind, minutes, price, date, start } = request;
          set({
            requests: requests.filter((r) => r.id !== id),
            upcoming: [
              ...upcoming,
              { id, name, handle, avatar, kind, minutes, price, date, start },
            ].sort(byTime),
          });
          showToast({
            tone: "refund",
            message: `Request accepted · ${name.split(" ")[0]}’s call is in Upcoming`,
            undo: undoTo({ requests, upcoming }),
          });
        },

        decline: (id) => {
          const { requests, hasDeclined, showToast } = get();
          const request = requests.find((r) => r.id === id);
          if (!request) return;
          set({ requests: requests.filter((r) => r.id !== id), hasDeclined: true });
          showToast({
            tone: "refund",
            message: `Request declined · ${request.name.split(" ")[0]} is refunded ₹${request.price.toLocaleString("en-IN")}`,
            undo: undoTo({ requests, hasDeclined }),
          });
        },

        cancelCall: (id) => {
          const { upcoming, phase, notice, showToast } = get();
          const call = upcoming.find((c) => c.id === id);
          if (!call) return;
          const wasNext = upcoming[0].id === id;
          set({
            upcoming: upcoming.filter((c) => c.id !== id),
            ...(wasNext && { phase: "upcoming" as const, notice: null }),
          });
          showToast({
            tone: "refund",
            message: `Call cancelled · ${call.name.split(" ")[0]} is refunded ₹${call.price.toLocaleString("en-IN")}`,
            undo: undoTo({ upcoming, phase, notice }),
          });
        },

        cancelAll: () => {
          const { upcoming, phase, notice, showToast } = get();
          set({ upcoming: [], phase: "upcoming", notice: null });
          showToast({
            tone: "refund",
            message: "All upcoming calls cancelled · Everyone is refunded",
            undo: undoTo({ upcoming, phase, notice }),
          });
        },

        saveAvailability: (availability) => set({ availability, setupDone: true, dirty: false }),
        showToast: (toast) => set({ toast: { ...toast, id: ++toastId } }),
      };
    },
    {
      name: "creators-app",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => (screenMode ? memoryStorage : window.localStorage)),
      partialize: ({ user, setupDone, requests, upcoming, hasDeclined, availability, pricing }) => ({
        user,
        setupDone,
        requests,
        upcoming,
        hasDeclined,
        availability,
        pricing,
      }),
    },
  ),
);

/** True once saved state has been read, so the server and first client render agree. */
export function useHydrated() {
  return useSyncExternalStore(
    (notify) => {
      const stop = useStore.persist.onFinishHydration(notify);
      if (!useStore.persist.hasHydrated()) void useStore.persist.rehydrate();
      return stop;
    },
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}
