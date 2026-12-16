"use client";

import { useEffect, useRef, useState } from "react";
import { checkOtp } from "@/lib/auth";
import { cx } from "@/lib/cx";
import { FieldError, SubmitButton } from "@/components/ui/form";
import { AuthCard, BackButton, StepHeading } from "./auth-shell";

const LENGTH = 6;
const RESEND_AFTER = 30;

/** Frame 3e: six digit code sent to the phone. */
export function OtpStep({
  phone,
  onBack,
  onDone,
  initialValue = "",
  initialError = false,
  paused,
}: {
  phone: string;
  onBack: () => void;
  onDone: () => Promise<void>;
  initialValue?: string;
  initialError?: boolean;
  /** Keeps the countdown still for design comparison. */
  paused?: boolean;
}) {
  const [digits, setDigits] = useState(() =>
    Array.from({ length: LENGTH }, (_, i) => initialValue[i] ?? ""),
  );
  const [wrong, setWrong] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_AFTER);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const code = digits.join("");

  useEffect(() => {
    if (paused || seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, paused]);

  /** Writes one or more digits from `index`, so typing, paste and autofill all work. */
  function write(index: number, text: string) {
    const incoming = text.replace(/\D/g, "").slice(0, LENGTH - index);
    const next = [...digits];
    if (!incoming) next[index] = "";
    [...incoming].forEach((digit, i) => (next[index + i] = digit));
    setDigits(next);
    setWrong(false);
    if (incoming) boxes.current[Math.min(index + incoming.length, LENGTH - 1)]?.focus();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (code.length < LENGTH) return;
    setBusy(true);
    if (await checkOtp(code)) return onDone();
    setWrong(true);
    setBusy(false);
  }

  return (
    <AuthCard top={287}>
      <BackButton onClick={onBack} />
      <StepHeading title="Enter verification code">We sent a 6-digit code to {phone}.</StepHeading>
      <form onSubmit={submit} className="flex flex-col gap-6">
        <fieldset className="flex justify-between gap-1.5">
          <legend className="sr-only">Verification code</legend>
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                boxes.current[i] = el;
              }}
              value={digit}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={wrong || undefined}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                const text = e.target.value;
                // A filled box reports "old+new"; keep only what was just typed.
                write(i, text.length === 2 && digit ? text.replace(digit, "") : text);
              }}
              onPaste={(e) => {
                e.preventDefault();
                write(i, e.clipboardData.getData("text"));
              }}
              onKeyDown={(e) => {
                // Typing over a filled box with the same digit fires no change event.
                if (/^\d$/.test(e.key) && !e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  write(i, e.key);
                }
                if (e.key === "Backspace" && !digit) boxes.current[i - 1]?.focus();
                if (e.key === "ArrowLeft") boxes.current[i - 1]?.focus();
                if (e.key === "ArrowRight") boxes.current[i + 1]?.focus();
              }}
              className={cx(
                "h-12 w-full max-w-14 min-w-0 rounded-lg border bg-white text-center font-inter text-[20px]/[24px] font-medium sm:h-14",
                wrong
                  ? "border-error text-error shadow-[inset_0_0_0_0.5px_var(--color-error)]"
                  : "border-line text-[#17171c] focus:border-ink",
              )}
            />
          ))}
        </fieldset>
        {wrong && <FieldError>That code didn&apos;t match. Try again.</FieldError>}
        <p className="t12 flex justify-center gap-1 text-muted">
          Didn&apos;t get a code?
          {seconds > 0 ? (
            <span className="text-body">Resend in 00:{String(seconds).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              onClick={() => setSeconds(RESEND_AFTER)}
              className="font-medium text-body hover:underline"
            >
              Resend code
            </button>
          )}
        </p>
        <SubmitButton disabled={code.length < LENGTH} busy={busy}>
          Verify
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
