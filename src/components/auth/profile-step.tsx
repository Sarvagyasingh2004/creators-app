"use client";

import { useId, useRef, useState } from "react";
import { isUsernameTaken, suggestUsernames } from "@/lib/auth";
import { cx } from "@/lib/cx";
import { FieldError, SubmitButton, TextField } from "@/components/ui/form";
import { CropDialog } from "./crop-dialog";

const MAX_BYTES = 5 * 1024 * 1024;

export type Profile = { firstName: string; lastName: string; username: string; photo?: string };
type PhotoError = "invalid" | "missing" | null;

const PHOTO_ERRORS = {
  invalid: "This file is too large. Please use a PNG or JPG under 5MB.",
  type: "This file type isn’t supported. Please use a PNG or JPG under 5MB.",
  missing: "A profile photo is required",
};

/** Frames 3f: name, username and photo, with every error state. */
export function ProfileStep({
  onDone,
  initial,
  initialPhotoError = null,
  initialTaken = false,
  initialCrop,
}: {
  onDone: (profile: Profile) => Promise<void>;
  initial?: Partial<Profile>;
  initialPhotoError?: PhotoError;
  initialTaken?: boolean;
  initialCrop?: string;
}) {
  const [firstName, setFirstName] = useState(initial?.firstName ?? "");
  const [lastName, setLastName] = useState(initial?.lastName ?? "");
  const [username, setUsername] = useState(initial?.username ?? "");
  const [photo, setPhoto] = useState(initial?.photo);
  const [photoError, setPhotoError] = useState<keyof typeof PHOTO_ERRORS | null>(initialPhotoError);
  const [taken, setTaken] = useState(initialTaken);
  const [cropping, setCropping] = useState(initialCrop);
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const id = useId();

  const complete = Boolean(firstName.trim() && lastName.trim() && username);

  function pick(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) return setPhotoError("type");
    if (file.size > MAX_BYTES) return setPhotoError("invalid");
    setPhotoError(null);
    setCropping(URL.createObjectURL(file));
  }

  function closeCrop() {
    if (cropping?.startsWith("blob:")) URL.revokeObjectURL(cropping);
    setCropping(undefined);
  }

  function changeUsername(value: string) {
    setUsername(value.toLowerCase().replace(/[^a-z0-9._]/g, ""));
    setTaken(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!photo) return setPhotoError((current) => current ?? "missing");
    setBusy(true);
    if (await isUsernameTaken(username)) {
      setTaken(true);
      setBusy(false);
      return;
    }
    await onDone({ firstName: firstName.trim(), lastName: lastName.trim(), username, photo });
  }

  const openPicker = () => picker.current?.click();

  return (
    <>
      <div
        style={{ marginTop: "max(24px, calc(50dvh - 258px))" }}
        className="mx-auto mb-6 w-full max-w-[440px] rounded-2xl border border-line bg-white px-6 py-12 font-inter shadow-profile sm:px-10"
      >
        <form onSubmit={submit} className="flex flex-col items-center gap-6">
          <h1 className="text-center text-[28px]/[34px] font-bold">Complete your profile</h1>
          <p className="text-[14px]/[17px] text-muted">This is how fans will see you.</p>

          <input
            ref={picker}
            type="file"
            accept="image/png,image/jpeg"
            hidden
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {photo ? (
            <button type="button" onClick={openPicker} className="flex flex-col items-center gap-1.5">
              <span className="block h-[90px] w-[90px]">
                {/* eslint-disable-next-line @next/next/no-img-element -- cropped data URL */}
                <img src={photo} alt="Your profile photo" className="size-[85px] rounded-full object-cover" />
              </span>
              <span className="text-[13px]/[16px] font-medium text-muted underline underline-offset-2">
                Replace Photo
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openPicker}
              aria-label="Upload a profile photo"
              className={cx(
                "relative size-[90px] rounded-full bg-[#d9d9d9] transition-colors hover:bg-[#cfcfcf]",
                photoError && "shadow-[inset_0_0_0_2px_var(--color-badge)]",
              )}
            >
              <svg
                className="absolute inset-0 m-auto"
                width="45"
                height="45"
                viewBox="0 0 32 32"
                fill="none"
                stroke="#808080"
                strokeWidth="2.667"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <circle cx="16" cy="9.33" r="5.33" />
                <path d="M6.67 24.67a5.33 5.33 0 0 1 5.33-5.34h8a5.33 5.33 0 0 1 5.33 5.34A3.33 3.33 0 0 1 22 28H10a3.33 3.33 0 0 1-3.33-3.33Z" />
              </svg>
              <span
                aria-hidden
                className="absolute top-[68px] left-[68px] grid size-[22px] place-items-center rounded-full bg-body text-[14px] leading-none font-bold text-white"
              >
                +
              </span>
            </button>
          )}
          {photoError && (
            <FieldError size={16} className="text-[#9c2226]! [&>svg]:text-error">
              {PHOTO_ERRORS[photoError]}
            </FieldError>
          )}

          <div className="grid w-full grid-cols-2 gap-3">
            <Field id={`${id}-first`} label="First Name">
              <TextField
                id={`${id}-first`}
                autoComplete="given-name"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </Field>
            <Field id={`${id}-last`} label="Last Name">
              <TextField
                id={`${id}-last`}
                autoComplete="family-name"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </Field>
          </div>

          <Field id={`${id}-user`} label="Username">
            <TextField
              id={`${id}-user`}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Choose a username"
              value={username}
              invalid={taken}
              onChange={(e) => changeUsername(e.target.value)}
            />
            {taken && (
              <>
                <FieldError>This username is already taken.</FieldError>
                <div className="flex flex-wrap gap-2 text-[12px]/[15px] text-[#73737a]">
                  Try:
                  {suggestUsernames(firstName, lastName, username).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => changeUsername(name)}
                      className="tap before:inset-x-0! before:-inset-y-1! rounded-full bg-[#f2f2f5] px-2.5 py-1 text-[#17171c] hover:bg-line"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </Field>

          <p className="max-w-full truncate text-[12px]/[15px] text-faint">
            creators.app/{username || "username"}
          </p>
          <SubmitButton
            disabled={!complete}
            busy={busy}
            muted={Boolean(photoError)}
            medium
            className={cx(photo && complete && !taken && "bg-brand! hover:bg-[#4a22e0]!")}
          >
            Continue
          </SubmitButton>
        </form>
      </div>

      {cropping && (
        <CropDialog
          src={cropping}
          onCancel={closeCrop}
          onRetry={() => {
            closeCrop();
            openPicker();
          }}
          onSave={(dataUrl) => {
            setPhoto(dataUrl);
            closeCrop();
          }}
        />
      )}
    </>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px]/[16px] font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
