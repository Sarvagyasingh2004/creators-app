"use client";

import { useId, useState } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

/** 56px text field from the login flow. */
export function TextField({
  invalid,
  className,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cx(
        "h-14 w-full rounded-lg border bg-white px-4 text-[16px]/[24px] transition-shadow",
        invalid
          ? "border-error shadow-[inset_0_0_0_0.5px_var(--color-error)]"
          : "border-line focus:border-ink",
        className,
      )}
      {...rest}
    />
  );
}

export function PasswordField({
  visible: startVisible = false,
  ...props
}: React.ComponentProps<typeof TextField> & { visible?: boolean }) {
  const [visible, setVisible] = useState(startVisible);
  return (
    <div className="relative">
      <TextField {...props} type={visible ? "text" : "password"} className="pr-14" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute top-1/2 right-4 -translate-y-1/2 rounded text-[#73737a] before:absolute before:-inset-3 hover:text-ink"
      >
        <Icon name="Eye" size={20} />
      </button>
    </div>
  );
}

export function FieldError({
  children,
  size = 14,
  className,
}: {
  children: React.ReactNode;
  size?: number;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={cx("flex items-center gap-1.5 font-inter text-[12px]/[15px] text-error", className)}
    >
      <Icon name="Warning" size={size} />
      <span>{children}</span>
    </p>
  );
}

/** Full-width 48px button from the login flow. */
export function SubmitButton({
  muted,
  busy,
  medium,
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Greyed look while something still needs fixing. */
  muted?: boolean;
  busy?: boolean;
  /** Medium weight, as on the profile screens. */
  medium?: boolean;
}) {
  return (
    <button
      type="submit"
      aria-busy={busy || undefined}
      className={cx(
        "flex h-12 w-full items-center justify-center rounded-lg px-6 text-[16px]/[24px] transition-colors",
        medium ? "font-medium" : "font-semibold",
        "disabled:bg-[#e5e5e8] disabled:text-[#a6a6ad]",
        muted ? "bg-[#8a8a94] text-white" : "bg-ink text-white hover:bg-body",
        busy && "pointer-events-none opacity-80",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

const BOXES = {
  /** 20px box used on the weekly hours rows */
  20: "size-5",
  /** 18px box used in dialogs and popovers */
  18: "size-[18px]",
};

export function Checkbox({
  checked,
  onChange,
  size = 18,
  disabled,
  children,
  label,
  className,
}: {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  size?: keyof typeof BOXES;
  disabled?: boolean;
  children?: React.ReactNode;
  /** Accessible name when there is no visible label next to the box. */
  label?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cx("flex items-center", className)}>
      <span className={cx("relative shrink-0", BOXES[size])}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-label={label}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-[5px] border-0 disabled:cursor-not-allowed"
        />
        <span
          aria-hidden
          className={cx(
            "pointer-events-none grid size-full place-items-center rounded-[5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
            disabled
              ? "border border-line-strong bg-surface text-subtle"
              : checked
                ? "bg-ink text-white"
                : cx("border-line-strong bg-white", size === 20 ? "border-[1.5px]" : "border"),
          )}
        >
          {checked && <Icon name="Check" size={size === 20 ? 13 : 12} />}
        </span>
      </span>
      {children && (
        <label htmlFor={id} className={cx("flex-1", disabled && "cursor-not-allowed!")}>
          {children}
        </label>
      )}
    </div>
  );
}
