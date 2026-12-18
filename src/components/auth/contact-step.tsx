"use client";

import { useState } from "react";
import { formatPhone, isEmail, isPhone } from "@/lib/auth";
import { FieldError, SubmitButton, TextField } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { AuthCard } from "./auth-shell";

export type ContactMode = "email" | "phone";

const COPY = {
  email: {
    label: "Email",
    placeholder: "you@email.com",
    button: "Continue with Email",
    toggle: "Use Mobile Number",
    icon: "DeviceMobile",
    error: "Please enter a valid email address.",
  },
  phone: {
    label: "Mobile number",
    placeholder: "+91 00000 00000",
    button: "Send Code",
    toggle: "Use Email",
    icon: "Envelope",
    error: "Please enter a valid 10-digit mobile number.",
  },
} as const;

/** Frames 3a: sign in or sign up, by email or by phone. */
export function ContactStep({
  mode,
  onModeChange,
  initialValue = "",
  initialError = false,
  top = mode === "email" ? 174.5 : 262,
  onContinue,
  onSocial,
}: {
  mode: ContactMode;
  onModeChange: (mode: ContactMode) => void;
  initialValue?: string;
  initialError?: boolean;
  top?: number;
  onContinue: (contact: string) => Promise<void>;
  onSocial: () => void;
}) {
  const [value, setValue] = useState(initialValue);
  const [invalid, setInvalid] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const valid = mode === "email" ? isEmail(value) : isPhone(value);
    setInvalid(!valid);
    if (!valid) return;
    setBusy(true);
    await onContinue(value.trim());
  }

  return (
    <AuthCard top={top} padded={false}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6 p-6 sm:p-12 sm:pb-8">
        {/* eslint-disable-next-line @next/next/no-img-element -- brand mark is still a placeholder in the design */}
        <img
          src="/images/placeholder.png"
          alt=""
          width={72}
          height={72}
          className="mx-auto size-[72px] rounded-full"
        />
        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-[20px]/[28px] font-semibold">Welcome to Creators.app</h1>
          <p className="text-[16px]/[24px] text-muted">Please sign in or sign up below.</p>
        </div>

        <div className="flex items-center justify-between gap-3 text-[16px]/[24px] font-semibold">
          <label htmlFor="contact">{copy.label}</label>
          <button
            type="button"
            onClick={() => onModeChange(mode === "email" ? "phone" : "email")}
            className="flex items-center gap-1.5 text-muted hover:text-ink"
          >
            <Icon name={copy.icon} />
            {copy.toggle}
          </button>
        </div>

        <TextField
          id="contact"
          name={mode}
          type={mode === "email" ? "email" : "tel"}
          inputMode={mode === "email" ? "email" : "tel"}
          autoComplete={mode === "email" ? "email" : "tel"}
          placeholder={copy.placeholder}
          value={value}
          invalid={invalid}
          className={invalid ? "text-[#17171c]" : "text-body"}
          aria-describedby={invalid ? "contact-error" : undefined}
          onChange={(e) => {
            setValue(mode === "email" ? e.target.value : formatPhone(e.target.value));
            setInvalid(false);
          }}
        />
        {invalid && (
          <div id="contact-error">
            <FieldError>{copy.error}</FieldError>
          </div>
        )}
        <SubmitButton disabled={!value.trim()} busy={busy}>
          {copy.button}
        </SubmitButton>
      </form>

      {mode === "email" && (
        <div className="flex flex-col gap-3 border-t border-[#f0eeeb] p-6 sm:px-12 sm:pt-8 sm:pb-12">
          {(["Google", "Apple"] as const).map((provider) => (
            <button
              key={provider}
              type="button"
              onClick={onSocial}
              className="flex h-[42px] items-center justify-center gap-2.5 rounded-xl border border-line bg-[#fafaf8] text-[16px]/[24px] font-semibold hover:bg-sand"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- 1 KB local SVG */}
              <img src={`/icons/${provider.toLowerCase()}.svg`} alt="" width={20} height={20} />
              Sign in with {provider}
            </button>
          ))}
        </div>
      )}
    </AuthCard>
  );
}
