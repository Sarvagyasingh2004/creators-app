import { expect, type Page } from "@playwright/test";

export const DEMO = { email: "aanya@example.com", password: "Aanya@123", otp: "482916" };

export async function enterEmail(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Continue with Email" }).click();
}

/** Signs in as the existing creator and lands on Bookings. */
export async function signIn(page: Page) {
  await enterEmail(page, DEMO.email);
  await page.getByLabel("Password", { exact: true }).fill(DEMO.password);
  await page.getByRole("button", { name: "Log In" }).click();
  await page.waitForURL("**/bookings");
  await expect(page.getByRole("heading", { name: "Bookings", level: 1 })).toBeVisible();
}

export async function openAvailability(page: Page) {
  await signIn(page);
  await page.getByRole("button", { name: "Manage availability & Pricing" }).click();
  await expect(page.getByRole("heading", { name: "Weekly hours" })).toBeVisible();
}

/** Sidebar links sit behind the menu button on small screens. */
export async function openFromSidebar(page: Page, name: string) {
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("complementary").getByRole("link", { name }).click();
}

/** A small valid PNG, drawn by the browser so no fixture file is needed. */
export async function photo(page: Page) {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 800;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#7a5cff";
    ctx.fillRect(0, 0, 600, 800);
    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(200, 300, 200, 200);
    return canvas.toDataURL("image/png");
  });
  return { name: "me.png", mimeType: "image/png", buffer: Buffer.from(dataUrl.split(",")[1], "base64") };
}
