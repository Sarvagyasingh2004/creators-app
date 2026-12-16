import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/icon";
import { Landing } from "./landing";

/**
 * Blurred landing page with one card on top. `top` is the card's y position in
 * the 960px tall Figma frame; on other window heights it moves with the centre.
 */
export function AuthShell({
  light,
  children,
}: {
  /** First step uses a lighter veil than the rest of the flow. */
  light?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative h-dvh overflow-hidden">
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <Landing backdrop />
      </div>
      <div
        className={cx(
          "absolute inset-0",
          light ? "bg-white/80 backdrop-blur-[2px]" : "bg-white/50 backdrop-blur-[9.3px]",
        )}
      />
      <main className="relative h-full overflow-y-auto px-4">{children}</main>
    </div>
  );
}

export function AuthCard({
  top,
  padded = true,
  children,
}: {
  top: number;
  padded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ marginTop: `max(24px, calc(50dvh - ${480 - top}px))` }}
      className={cx(
        "mx-auto mb-6 w-full max-w-[560px] rounded-3xl border border-line bg-white shadow-auth",
        padded && "flex flex-col gap-6 p-6 sm:p-12",
      )}
    >
      {children}
    </div>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="relative size-4 text-body before:absolute before:-inset-3 hover:text-ink"
    >
      <Icon name="ArrowLeft" />
    </button>
  );
}

export function EmailChip({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 items-center justify-between gap-3 rounded-lg bg-sand px-4 text-[16px]/[24px]">
      <span className="truncate">{email}</span>
      <button type="button" onClick={onEdit} className="font-semibold text-ink hover:underline">
        Edit
      </button>
    </div>
  );
}

export function StepHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-[18px]/[28px] font-medium">{title}</h1>
      <p className="text-[16px]/[24px] text-muted">{children}</p>
    </div>
  );
}
