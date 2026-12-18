"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createAccount, DEMO, findUser } from "@/lib/auth";
import { AANYA } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { User } from "@/lib/types";
import { AuthShell } from "./auth-shell";
import { ContactStep, type ContactMode } from "./contact-step";
import { DemoHint } from "./demo-hint";
import { OtpStep } from "./otp-step";
import { CreatePasswordStep, InboxStep, LoginPasswordStep, ResetStep } from "./password-steps";
import { ProfileStep, type Profile } from "./profile-step";

type Step = "contact" | "password" | "create" | "inbox" | "reset" | "otp" | "profile";

type Preset = {
  step: Step;
  mode?: ContactMode;
  value?: string;
  error?: boolean;
  profile?: Partial<Profile>;
  photoError?: "invalid" | "missing";
  crop?: string;
  /** Card position, when the frame draws it somewhere else. */
  top?: number;
};

const NAMES = { firstName: "Aanya", lastName: "Kapoor", username: "aanya" };

/** Exact states drawn in Figma, opened with /login?screen=<key>. */
const PRESETS: Record<string, Preset> = {
  "3a": { step: "contact" },
  "3a-filled": { step: "contact", value: DEMO.email, top: 223 },
  "3a-error": { step: "contact", value: "aanya.kapoor", error: true },
  "3a-phone": { step: "contact", mode: "phone" },
  "3a-phone-filled": { step: "contact", mode: "phone", value: DEMO.phone },
  "3b": { step: "password" },
  "3b-filled": { step: "password", value: "password" },
  "3b-error": { step: "password", value: "password", error: true },
  "3b-inbox": { step: "inbox" },
  "3b-reset": { step: "reset" },
  "3c": { step: "create" },
  "3c-filled": { step: "create", value: "Creat0r!" },
  "3c-error": { step: "create", value: "weak123", error: true },
  "3e": { step: "otp" },
  "3e-filled": { step: "otp", value: DEMO.otp },
  "3e-error": { step: "otp", value: DEMO.otp, error: true },
  "3f": { step: "profile" },
  "3f-filled": { step: "profile", profile: NAMES },
  "3f-photo": { step: "profile", profile: { ...NAMES, photo: "/images/creator.jpg" } },
  "3f-crop": { step: "profile", profile: NAMES, crop: "/images/creator.jpg" },
  "3f-crop-failed": { step: "profile", profile: NAMES, crop: "failed" },
  "3f-too-large": { step: "profile", profile: NAMES, photoError: "invalid" },
  "3f-no-photo": { step: "profile", profile: NAMES, photoError: "missing" },
  "3f-username-taken": { step: "profile", profile: NAMES, error: true },
};

export function LoginFlow() {
  const router = useRouter();
  const signIn = useStore((s) => s.signIn);
  const screen = useSearchParams().get("screen");
  const preset: Preset = (screen && PRESETS[screen]) || { step: "contact" };

  const [step, setStep] = useState<Step>(preset.step);
  const [mode, setMode] = useState<ContactMode>(preset.mode ?? "email");
  const [contact, setContact] = useState(
    !screen
      ? ""
      : preset.step === "contact"
        ? (preset.value ?? "")
        : preset.step === "otp"
          ? DEMO.phone
          : preset.step === "create"
            ? "new.creator@example.com"
            : DEMO.email,
  );
  const [known, setKnown] = useState<User | null>(null);
  const [password, setPassword] = useState<string>();

  function enter(user: User, to = "/bookings") {
    signIn(user);
    router.push(to);
  }

  async function continueWith(value: string) {
    setContact(value);
    const user = await findUser(value);
    setKnown(user);
    if (mode === "phone") setStep("otp");
    else setStep(user ? "password" : "create");
  }

  /** People with an account go straight in, new people complete their profile. */
  async function afterSignIn() {
    const user = known ?? (await findUser(contact));
    if (user) enter(user);
    else setStep("profile");
  }

  async function finishProfile(profile: Profile) {
    const user: User = { ...profile, contact, isNew: true };
    await createAccount(user, password);
    enter(user, "/website");
  }

  const toContact = () => setStep("contact");
  const toPassword = () => setStep("password");

  return (
    <AuthShell light={step === "contact"}>
      {step === "contact" && (
        <ContactStep
          key={mode}
          mode={mode}
          onModeChange={(next) => {
            setMode(next);
            setContact("");
          }}
          initialValue={contact}
          initialError={preset.step === "contact" && preset.error}
          top={mode === "email" ? preset.top : undefined}
          onContinue={continueWith}
          onSocial={() => enter(AANYA)}
        />
      )}
      {step === "password" && (
        <LoginPasswordStep
          email={contact}
          onBack={toContact}
          onForgot={() => setStep("inbox")}
          onDone={afterSignIn}
          initialValue={preset.value}
          initialError={preset.error}
        />
      )}
      {step === "inbox" && (
        <InboxStep email={contact} onBack={toPassword} onEdit={toContact} onResend={() => setStep("reset")} />
      )}
      {step === "reset" && (
        <ResetStep email={contact} onBack={toPassword} onEdit={toContact} onSend={() => setStep("inbox")} />
      )}
      {step === "create" && (
        <CreatePasswordStep
          email={contact}
          onBack={toContact}
          initialValue={preset.value}
          initialError={preset.error}
          onDone={(value) => {
            setPassword(value);
            setStep("profile");
          }}
        />
      )}
      {step === "otp" && (
        <OtpStep
          phone={contact}
          onBack={toContact}
          onDone={afterSignIn}
          initialValue={preset.value}
          initialError={preset.error}
          paused={Boolean(screen)}
        />
      )}
      {step === "profile" && (
        <ProfileStep
          initial={preset.profile}
          initialPhotoError={preset.photoError}
          initialTaken={preset.error}
          initialCrop={preset.crop}
          onDone={finishProfile}
        />
      )}
      {!screen && <DemoHint />}
    </AuthShell>
  );
}
