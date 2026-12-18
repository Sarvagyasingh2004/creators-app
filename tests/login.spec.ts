import { expect, test } from "@playwright/test";
import { DEMO, enterEmail, photo, signIn } from "./helpers";

test("dashboard needs a signed-in user", async ({ page }) => {
  for (const path of ["/bookings", "/bookings/availability", "/home", "/messages"]) {
    await page.goto(path);
    await page.waitForURL("**/login");
  }
});

test("email is checked before moving on", async ({ page }) => {
  await page.goto("/login");
  const next = page.getByRole("button", { name: "Continue with Email" });
  await expect(next).toBeDisabled();
  for (const bad of ["aanya.kapoor", "a@b", "a b@c.com", "@c.com"]) {
    await page.getByLabel("Email", { exact: true }).fill(bad);
    await next.click();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
  }
  await page.getByLabel("Email", { exact: true }).fill("ok@c.com");
  await expect(page.getByText("Please enter a valid email address.")).toBeHidden();
});

test("existing creator: wrong password, then in", async ({ page }) => {
  await enterEmail(page, DEMO.email.toUpperCase());
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("wrong");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Incorrect password. Try again or reset it.")).toBeVisible();
  await password.fill(DEMO.password);
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.keyboard.press("Tab");
  await page.getByRole("button", { name: "Log In" }).click();
  await page.waitForURL("**/bookings");
});

test("password recovery loop and edit email", async ({ page }) => {
  await enterEmail(page, DEMO.email);
  await page.getByRole("button", { name: "Forgot password?" }).click();
  await expect(page.getByText(`We've sent a password reset link to ${DEMO.email}.`)).toBeVisible();
  await page.getByRole("button", { name: "Didn't get it? Resend link" }).click();
  await page.getByRole("button", { name: "Send Reset Link" }).click();
  await page.getByRole("button", { name: "Back to Log In" }).click();
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(DEMO.email);
});

test("Google and Apple sign in", async ({ page }) => {
  for (const provider of ["Google", "Apple"]) {
    await page.goto("/login");
    await page.getByRole("button", { name: `Sign in with ${provider}` }).click();
    await page.waitForURL("**/bookings");
  }
});

test("phone number formatting", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Use Mobile Number" }).click();
  const phone = page.getByLabel("Mobile number");
  for (const typed of ["9876543210", "+919876543210", "98765 43210"]) {
    await phone.fill("");
    await phone.pressSequentially(typed);
    await expect(phone).toHaveValue("+91 98765 43210");
  }
  // Pasted or autofilled with the country code but no plus sign.
  await phone.fill("919876543210");
  await expect(phone).toHaveValue("+91 98765 43210");
  for (let i = 0; i < 20; i++) await phone.press("Backspace");
  await expect(phone).toHaveValue("");
  await phone.fill("12345");
  await page.getByRole("button", { name: "Send Code" }).click();
  await expect(page.getByText("Please enter a valid 10-digit mobile number.")).toBeVisible();
});

test("verification code: typing, errors, paste and resend", async ({ page }) => {
  await page.clock.install();
  await page.goto("/login");
  await page.getByRole("button", { name: "Use Mobile Number" }).click();
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByRole("button", { name: "Send Code" }).click();
  await page.clock.runFor(1000);

  const digit = (n: number) => page.getByLabel(`Digit ${n}`);
  await digit(1).click();
  await page.keyboard.type("1111");
  await expect(page.getByRole("button", { name: "Verify" })).toBeDisabled();
  await page.keyboard.type("11");
  await page.getByRole("button", { name: "Verify" }).click();
  await page.clock.runFor(1000);
  await expect(page.getByText("That code didn't match. Try again.")).toBeVisible();

  // Backspace walks back through the boxes.
  await digit(6).click();
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await expect(digit(5)).toBeFocused();

  await page.clock.runFor(31_000);
  await page.getByRole("button", { name: "Resend code" }).click();
  await expect(page.getByText("Resend in 00:30")).toBeVisible();

  await digit(1).evaluate((box, code) => {
    const data = new DataTransfer();
    data.setData("text", `Your code: ${code}`);
    box.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, DEMO.otp);
  await expect(digit(6)).toHaveValue("6");
  await page.getByRole("button", { name: "Verify" }).click();
  await page.clock.runFor(2000);
  await page.waitForURL("**/bookings");
});

test("new creator: password, photo, username, website, then back in", async ({ page }) => {
  await enterEmail(page, "riya@example.com");
  const password = page.getByLabel("New password");
  const create = page.getByRole("button", { name: "Create Account" });
  for (const weak of ["short1!", "alllettersss", "12345678", "letters123"]) {
    await password.fill(weak);
    await password.blur();
    await expect(page.getByText("Password must be 8+ characters")).toBeVisible();
    await expect(create).toBeDisabled();
  }
  await password.fill("Str0ng!pass");
  await create.click();

  const go = page.getByRole("button", { name: "Continue" });
  await expect(go).toBeDisabled();
  await page.getByLabel("First Name").fill("Riya");
  await page.getByLabel("Last Name").fill("Nair");
  await page.getByLabel("Username").fill("Aan ya!");
  await expect(page.getByLabel("Username")).toHaveValue("aanya");
  await go.click();
  await expect(page.getByText("A profile photo is required")).toBeVisible();

  const file = page.locator('input[type="file"]');
  await file.setInputFiles({ name: "a.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await expect(page.getByText("This file type isn’t supported.")).toBeVisible();
  await file.setInputFiles({
    name: "big.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(page.getByText("This file is too large.")).toBeVisible();
  await file.setInputFiles({ name: "bad.png", mimeType: "image/png", buffer: Buffer.from("nope") });
  await expect(page.getByRole("dialog", { name: "Upload failed" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await file.setInputFiles(await photo(page));
  await page.getByLabel("Zoom").fill("2.5");
  await page.getByRole("button", { name: "Save Photo" }).click();
  const saved = page.getByAltText("Your profile photo");
  await expect(saved).toBeVisible();
  // The middle of the test photo is yellow, so a centred crop must be too.
  const middle = await saved.evaluate((img: HTMLImageElement) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = img.naturalWidth;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    return [...ctx.getImageData(img.naturalWidth / 2, img.naturalWidth / 2, 1, 1).data];
  });
  expect(middle[0]).toBeGreaterThan(230);
  expect(middle[2]).toBeLessThan(40);

  await go.click();
  await expect(page.getByText("This username is already taken.")).toBeVisible();
  await page.getByRole("button", { name: "riya.nair" }).click();
  await go.click();
  await page.waitForURL("**/website");
  await expect(page.getByText("creators.app/riya.nair").first()).toBeVisible();
  await page.getByText("Orange").click();
  await page.getByText("Urbanist").click();
  await page.getByRole("button", { name: "Skip to Dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Get paid for your time" })).toBeVisible();

  // Same person again: no profile step the second time.
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("button", { name: "Account: Riya Nair" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/login");
  await enterEmail(page, "riya@example.com");
  await page.getByLabel("Password", { exact: true }).fill("Str0ng!pass");
  await page.getByRole("button", { name: "Log In" }).click();
  await page.waitForURL("**/bookings");
});

test("damaged saved data does not break the app", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem("creators-app", "{not json");
    localStorage.setItem("creators-app:accounts", "[broken");
  });
  await signIn(page);
  await expect(page.getByRole("article")).toHaveCount(2);
});
