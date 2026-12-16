"use client";

import { useState } from "react";
import { checkPassword, isStrongPassword } from "@/lib/auth";
import { FieldError, PasswordField, SubmitButton } from "@/components/ui/form";
import { AuthCard, BackButton, EmailChip, StepHeading } from "./auth-shell";

type StepProps = {
  email: string;
  onBack: () => void;
  initialValue?: string;
  initialError?: boolean;
};

/** Frame 3b: the email belongs to someone, ask for the password. */
export function LoginPasswordStep({
  email,
  onBack,
  onForgot,
  onDone,
  initialValue = "",
  initialError = false,
}: StepProps & { onForgot: () => void; onDone: () => Promise<void> }) {
  const [password, setPassword] = useState(initialValue);
  const [wrong, setWrong] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (await checkPassword(email, password)) return onDone();
    setWrong(true);
    setBusy(false);
  }

  return (
    <AuthCard top={251}>
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onBack} />
      <StepHeading title="Enter your password">
        Welcome back! Enter your password to continue.
      </StepHeading>
      <form onSubmit={submit} className="flex flex-col gap-6">
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        <div className="flex flex-col gap-2">
          <PasswordField
            name="password"
            autoComplete="current-password"
            aria-label="Password"
            placeholder="Enter your password"
            value={password}
            invalid={wrong}
            onChange={(e) => {
              setPassword(e.target.value);
              setWrong(false);
            }}
          />
          {wrong && <FieldError>Incorrect password. Try again or reset it.</FieldError>}
          <button
            type="button"
            onClick={onForgot}
            className="self-end text-[16px]/[24px] font-semibold text-ink hover:underline"
          >
            Forgot password?
          </button>
        </div>
        <SubmitButton disabled={!password} busy={busy}>
          Log In
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

/** Frame 3c: nobody has this email yet, create a password. */
export function CreatePasswordStep({
  email,
  onBack,
  onDone,
  initialValue = "",
  initialError = false,
}: StepProps & { onDone: (password: string) => void }) {
  const [password, setPassword] = useState(initialValue);
  const [touched, setTouched] = useState(initialError);
  const strong = isStrongPassword(password);
  const weak = touched && password !== "" && !strong;

  return (
    <AuthCard top={267}>
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onBack} />
      <StepHeading title="Create a password">
        You&apos;re creating a new Creators.app account.
      </StepHeading>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (strong) onDone(password);
        }}
      >
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        <div className="flex flex-col gap-3">
          <PasswordField
            name="new-password"
            autoComplete="new-password"
            aria-label="New password"
            placeholder="Create a password"
            visible={initialError}
            value={password}
            invalid={weak}
            onBlur={() => setTouched(true)}
            onChange={(e) => setPassword(e.target.value)}
          />
          {weak ? (
            <FieldError>
              Password must be 8+ characters and include a letter, a number, and a symbol.
            </FieldError>
          ) : (
            <p className="font-inter text-[12px]/[15px] text-faint">
              Use 8+ characters with a mix of letters, numbers &amp; symbols.
            </p>
          )}
        </div>
        <SubmitButton disabled={!strong}>Create Account</SubmitButton>
      </form>
    </AuthCard>
  );
}

/** Frame 3b-recovery-2: the reset link is on its way. */
export function InboxStep({
  email,
  onBack,
  onEdit,
  onResend,
}: {
  email: string;
  onBack: () => void;
  onEdit: () => void;
  onResend: () => void;
}) {
  return (
    <AuthCard top={251}>
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onEdit} />
      <StepHeading title="Check your inbox">
        We&apos;ve sent a password reset link to {email}.
      </StepHeading>
      <SubmitButton type="button" onClick={onBack}>
        Back to Log In
      </SubmitButton>
      <button
        type="button"
        onClick={onResend}
        className="self-start font-inter text-[13px]/[16px] text-faint hover:text-ink"
      >
        Didn&apos;t get it? Resend link
      </button>
    </AuthCard>
  );
}

/** Frame 3b-recovery-1: ask for the link again. */
export function ResetStep({
  email,
  onBack,
  onEdit,
  onSend,
}: {
  email: string;
  onBack: () => void;
  onEdit: () => void;
  onSend: () => void;
}) {
  return (
    <AuthCard top={251}>
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onEdit} />
      <StepHeading title="Reset your password">
        We&apos;ll send a reset link to the email above.
      </StepHeading>
      <SubmitButton type="button" onClick={onSend}>
        Send Reset Link
      </SubmitButton>
    </AuthCard>
  );
}
