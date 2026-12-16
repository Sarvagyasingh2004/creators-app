"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

/** Frame C49: the ⋯ button on any upcoming call reveals one button for all of them. */
export function CancelAllBar({
  onClose,
  onCancelAll,
  paused,
}: {
  onClose: () => void;
  onCancelAll: () => void;
  /** The confirm dialog is open, so ignore outside presses. */
  paused: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Element;
      if (ref.current?.contains(target) || target.closest("[data-call-menu]")) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [paused, onClose]);

  return (
    <div ref={ref} className="mt-3 flex justify-center max-xl:sticky max-xl:bottom-6 xl:mr-[326px]">
      <button
        type="button"
        onClick={onCancelAll}
        className="animate-rise t13 flex h-[49px] items-center rounded-xl border border-line bg-badge px-[21px] font-medium text-white hover:bg-danger"
      >
        Cancel all upcoming calls
      </button>
    </div>
  );
}

export function ConfirmDialog({
  title,
  action,
  dismiss,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  action: string;
  dismiss: string;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog label={title} onClose={onClose} className="w-[440px]">
      <div className="flex flex-col gap-3.5 p-6">
        <h2 className="text-[18px]/[23px] font-semibold text-ink">{title}</h2>
        <p className="text-[14px]/[21px] text-muted">{children}</p>
        <div className="grid grid-cols-2 items-start gap-2.5">
          <Button variant="outline" onClick={onClose}>
            {dismiss}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {action}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
