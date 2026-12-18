import { expect, test } from "@playwright/test";
import { openFromSidebar, signIn } from "./helpers";

test.beforeEach(async ({ page }) => signIn(page));

test("request panel opens, traps focus and closes three ways", async ({ page }) => {
  const open = page.getByRole("button", { name: "View details" }).first();
  const panel = page.getByRole("dialog", { name: "Request from Priya Sharma" });
  await open.click();
  await expect(panel.getByText("₹1,500 paid")).toBeVisible();
  await expect(panel.getByText("Fan since Aug 2026")).toBeVisible();
  for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
  expect(
    await page.evaluate(
      () => document.activeElement === document.body || !!document.activeElement?.closest("dialog"),
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(panel).toBeHidden();
});

test("decline with a note, then undo", async ({ page }) => {
  await page.getByRole("button", { name: "Decline" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Decline Priya’s request?" });
  const note = dialog.getByRole("textbox");
  await expect(note).toBeFocused();
  await note.fill("x".repeat(350));
  await expect(dialog.getByText("300 / 300")).toBeVisible();
  await dialog.getByText("Fully booked this week").click();
  await expect(dialog.getByRole("radio", { name: "Fully booked this week" })).toBeChecked();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);

  await page.getByRole("button", { name: "Decline" }).first().click();
  await dialog.getByRole("button", { name: "Decline request" }).click();
  await expect(page.getByText("Request declined · Priya is refunded ₹1,500")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Earned from calls · Oct")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
});

test("accepted requests join Upcoming in date order and survive a reload", async ({ page }) => {
  await page.getByRole("button", { name: "Accept" }).last().click();
  await page.getByRole("button", { name: "Accept" }).first().click();
  await expect(page.getByText("You’re all caught up")).toBeVisible();
  const names = page.getByRole("region", { name: "UPCOMING" }).getByRole("heading", { level: 3 });
  const order = ["Kabir Singh", "Ananya Rao", "Priya Sharma", "Rohan Mehta", "Meera Iyer"];
  await expect(names).toHaveText(order);
  await page.reload();
  await expect(names).toHaveText(order);
});

test("cancel one call, then all of them", async ({ page }) => {
  await page.getByRole("button", { name: "Details", exact: true }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancel call" }).click();
  await expect(page.getByText("Call cancelled · Ananya is refunded ₹800")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();

  const all = page.getByRole("button", { name: "Cancel all upcoming calls" });
  await page.getByRole("button", { name: "More options for Kabir Singh" }).click();
  await page.keyboard.press("Escape");
  await expect(all).toBeHidden();
  await page.getByRole("button", { name: "More options for Kabir Singh" }).click();
  await all.click();
  await expect(page.getByText("3 calls are cancelled")).toBeVisible();
  await page.getByRole("button", { name: "Cancel all calls" }).click();
  await expect(page.getByText("No upcoming calls")).toBeVisible();
  await expect(page.getByRole("region", { name: "Next call" })).toBeHidden();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: /More options/ })).toHaveCount(3);
});

test("past calls", async ({ page }) => {
  await page.getByRole("button", { name: "Past calls" }).click();
  await expect(page.getByRole("dialog", { name: "Past calls" }).getByRole("listitem")).toHaveCount(4);
});

test("call reminder, lobby and live state", async ({ page }) => {
  await openFromSidebar(page, "Home");
  await expect(page.getByText("Your call with Kabir is coming up")).toBeVisible();
  await openFromSidebar(page, "Messages");
  // It follows the creator to other pages.
  await expect(page.getByText("Your call with Kabir is coming up")).toBeVisible();
  await page.getByRole("button", { name: "Remind me in 5 min" }).click();
  await expect(page.getByText("Kabir is waiting — your call has started")).toBeVisible({ timeout: 8000 });
  await page.getByRole("button", { name: "Dismiss" }).click();
  await openFromSidebar(page, "Bookings");
  await expect(page.getByText("Started 2 min ago")).toBeVisible();
  await page.getByRole("button", { name: "Join now" }).first().click();
  await page.getByRole("checkbox", { name: "Camera" }).uncheck();
  await expect(page.getByText("Camera off")).toBeVisible();
  await page.getByRole("button", { name: "Join call" }).click();
  await expect(page.getByText("You’re in · Kabir can see you now")).toBeVisible();
});
