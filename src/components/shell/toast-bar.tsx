"use client";

import { useEffect } from "react";
import { cx } from "@/lib/cx";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/ui/icon";

/** Green nudge at the bottom of the screen (frames C32 and C40b). */
export function ToastBar() {
  const toast = useStore((s) => s.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => useStore.setState({ toast: null }), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-4">
      {toast && (
        <div
          key={toast.id}
          className={cx(
            "animate-rise t13 pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-white shadow-toast",
            toast.tone === "refund" ? "bg-success" : "bg-success-ink",
          )}
        >
          <Icon name="Check" />
          <span>{toast.message}</span>
          {toast.undo && (
            <button type="button" onClick={toast.undo} className="tap font-bold underline underline-offset-2">
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
