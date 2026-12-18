import { expect, test, type Page } from "@playwright/test";
import { openAvailability, openFromSidebar } from "./helpers";

test.beforeEach(async ({ page }) => openAvailability(page));

const save = (page: Page) => page.getByRole("button", { name: "Save availability" });
const change = (page: Page, what: string) => page.getByRole("button", { name: `Change ${what}` });

test("add, change and remove hours", async ({ page }) => {
  await expect(save(page)).toBeDisabled();
  await page.getByRole("button", { name: "Add hours on Monday" }).click();
  await page.getByRole("button", { name: "Start time: 7:00 PM" }).click();
  await expect(page.getByRole("option", { name: "6:00 PM In use" })).toBeDisabled();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Save these hours" }).click();
  await expect(change(page, "Monday 7:30 – 9:00 PM")).toBeVisible();
  await expect(save(page)).toBeEnabled();

  await change(page, "Monday 7:30 – 9:00 PM").click();
  await page.getByRole("button", { name: "End time: 9:00 PM" }).click();
  await page.getByRole("option", { name: "10:00 PM" }).click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(change(page, "Monday 7:30 – 9:00 PM")).toBeVisible();

  await change(page, "Monday 7:30 – 9:00 PM").click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(change(page, "Monday 7:30 – 9:00 PM")).toBeHidden();
});

test("hours can never overlap", async ({ page }) => {
  await page.getByRole("button", { name: "Add hours on Monday" }).click();
  await page.getByRole("button", { name: /^Start time/ }).click();
  await page.getByRole("option", { name: "8:00 AM" }).click();
  await page.getByRole("button", { name: /^End time/ }).click();
  await expect(page.getByRole("option", { name: "10:00 AM", exact: true })).toBeEnabled();
  await expect(page.getByRole("option", { name: "10:30 AM In use" })).toBeDisabled();
});

test("turning days on and off", async ({ page }) => {
  await page.getByRole("checkbox", { name: "Available on Sunday" }).check();
  await expect(change(page, "Sunday 10:00 AM – 6:00 PM")).toBeVisible();
  await page.getByRole("checkbox", { name: "Available on Monday" }).uncheck();
  await expect(page.getByRole("button", { name: "Add hours on Monday" })).toBeHidden();
});

test("copy hours, then copy again", async ({ page }) => {
  await page.getByRole("button", { name: "Copy Monday’s hours to other days" }).click();
  const popover = page.getByRole("dialog", { name: "Copy Monday’s hours" });
  await expect(popover.getByText("Turns it on")).toBeVisible();
  for (const day of ["Tuesday", "Wednesday", "Thursday", "Friday"]) await popover.getByLabel(day).uncheck();
  await expect(popover.getByRole("button", { name: "Copy", exact: true })).toBeDisabled();
  for (const day of ["Tuesday", "Wednesday", "Thursday", "Friday"]) await popover.getByLabel(day).check();
  await popover.getByRole("button", { name: "Copy to 4 days" }).click();
  await expect(change(page, "Friday 3:00 – 6:00 PM")).toBeVisible();

  await page.getByRole("button", { name: "Copy Tuesday’s hours to other days" }).click();
  await expect(page.getByText("Mon, Wed, Thu and Fri already have these hours")).toBeVisible();
  await page.getByRole("button", { name: "Copy to Saturday" }).click();
  await expect(change(page, "Saturday 3:00 – 6:00 PM")).toBeVisible();
});

test("save shows progress and keeps the change", async ({ page }) => {
  await page.getByRole("checkbox", { name: "Available on Sunday" }).check();
  await save(page).click();
  await expect(page.getByRole("button", { name: "Saving…" })).toBeDisabled();
  await expect(page.getByText("Availability saved · Your booked calls stay as they are")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Available on Sunday" })).toBeChecked();
});

test("hours are locked while saving", async ({ page }) => {
  await page.getByRole("checkbox", { name: "Available on Sunday" }).check();
  await save(page).click();
  await page
    .getByLabel("Available on Saturday")
    .click({ force: true, timeout: 500 })
    .catch(() => {});
  await expect(page.getByText("Availability saved")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Available on Saturday" })).toBeChecked();
});

test("leaving with unsaved changes: link, Back button, tab", async ({ page }) => {
  const dialog = page.getByRole("dialog", { name: "Save changes to availability?" });
  await page.getByRole("checkbox", { name: "Available on Sunday" }).check();

  await openFromSidebar(page, "Messages");
  await expect(dialog.getByText("You changed your weekly hours. If you leave now")).toBeVisible();
  await dialog.getByRole("button", { name: "Keep editing" }).click();

  await page.goBack();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Keep editing" }).click();
  await expect(page.getByRole("checkbox", { name: "Available on Sunday" })).toBeChecked();

  await page.getByRole("button", { name: "Notice before a booking: 24 hours" }).click();
  await page.getByRole("option", { name: "48 hours" }).click();
  await page.getByRole("tab", { name: "Pricing" }).click();
  await expect(dialog.getByText("You changed your booking rules. Save them before")).toBeVisible();
  await dialog.getByRole("button", { name: "Save availability" }).click();
  await expect(page.getByRole("heading", { name: "Call prices" })).toBeVisible();
  await page.getByRole("tab", { name: "Availability" }).click();
  await expect(page.getByRole("button", { name: "Notice before a booking: 48 hours" })).toBeVisible();

  await page.getByRole("checkbox", { name: "Available on Sunday" }).uncheck();
  await openFromSidebar(page, "Messages");
  await dialog.getByRole("button", { name: "Discard" }).click();
  await page.waitForURL("**/messages");
});

test("unavailable days: ranges, limits and warnings", async ({ page }) => {
  await page.getByRole("button", { name: "Add unavailable days" }).click();
  const dialog = page.getByRole("dialog", { name: "Add unavailable days" });
  const add = dialog.getByRole("button", { name: "Add unavailable days" });
  const day = (name: string) => dialog.getByRole("button", { name, exact: true });
  await expect(add).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Previous month" })).toBeDisabled();
  await expect(day("Sun, Oct 11")).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Fri, Oct 16, already unavailable" })).toBeDisabled();

  // Picking across Oct 15–18 starts again instead of overlapping it.
  await day("Wed, Oct 14").click();
  await day("Mon, Oct 19").click();
  await expect(dialog.getByText("Mon, Oct 19 · 1 day unavailable")).toBeVisible();
  // An earlier second day also starts again.
  await day("Mon, Oct 12").click();
  await expect(dialog.getByText("Mon, Oct 12 · 1 day unavailable")).toBeVisible();

  await day("Wed, Oct 21").click();
  await expect(dialog.getByText("1 booked call falls on these days")).toBeVisible();
  await dialog.getByRole("button", { name: "Next month" }).click();
  await expect(dialog.getByText("November 2026")).toBeVisible();
  await day("Mon, Nov 2").click();
  await expect(dialog.getByText("Wed, Oct 21 – Mon, Nov 2 · 13 days unavailable")).toBeVisible();
  await expect(dialog.getByText("2 booked calls fall on these days")).toBeVisible();
  await dialog.getByLabel("Note for yourself (optional)").fill("Goa shoot");
  await add.click();
  await expect(page.getByRole("heading", { name: "Goa shoot" })).toBeVisible();
  await page.getByRole("button", { name: "Remove Goa shoot" }).click();
  await expect(page.getByRole("heading", { name: "Goa shoot" })).toBeHidden();
});

test("pricing", async ({ page }) => {
  await page.getByRole("tab", { name: "Pricing" }).click();
  const button = page.getByRole("button", { name: "Save pricing" });
  await expect(button).toBeDisabled();
  await page.getByLabel("Video call").fill("");
  await expect(button).toBeDisabled();
  await page.getByLabel("Video call").fill("2000");
  await button.click();
  await expect(page.getByText("Pricing saved")).toBeVisible();
  await expect(button).toBeDisabled();
});
