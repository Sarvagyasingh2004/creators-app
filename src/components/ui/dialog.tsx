"use client";

import { useLayoutEffect, useRef } from "react";
import { cx } from "@/lib/cx";

/**
 * Wrapper around the native <dialog>: focus trapping, Escape and the backdrop
 * come from the browser. Mount it to open, unmount it to close.
 */
export function Dialog({
  kind = "modal",
  label,
  onClose,
  className,
  children,
}: {
  /** `sheet` slides in from the right, `modal` is centred. */
  kind?: "modal" | "sheet";
  label: string;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // A layout effect, so closing happens while the dialog is still on the page
  // and the browser can hand focus back to the button that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // Start on the marked field, or on the dialog itself instead of its close button.
    (dialog.querySelector<HTMLElement>("[data-autofocus]") ?? dialog).focus();

    // Lock the page behind, and fill the space its scrollbar leaves.
    const { style, clientWidth } = document.documentElement;
    style.paddingRight = `${window.innerWidth - clientWidth}px`;
    style.overflow = "hidden";
    return () => {
      dialog.close();
      if (document.querySelector("dialog[open]")) return;
      style.paddingRight = "";
      style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The dialog has no padding of its own, so a direct hit is the backdrop.
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={cx(
        "overflow-y-auto bg-white p-0 text-body",
        kind === "sheet"
          ? "sheet mr-0 ml-auto h-dvh max-h-none w-full max-w-[500px] shadow-panel sm:rounded-l-2xl"
          : "modal m-auto max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] rounded-[18px] shadow-modal",
        className,
      )}
    >
      {children}
    </dialog>
  );
}

export function CloseButton({
  onClick,
  className,
  label = "Close",
}: {
  onClick: () => void;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cx(
        "relative leading-none text-muted before:absolute before:-inset-3 hover:text-ink",
        className,
      )}
    >
      <svg width="1em" height="1em" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
      </svg>
    </button>
  );
}
