import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { SCREENS } from "../src/lib/screens";

const SIZES = [320, 390, 768, 1024, 1280, 1440, 1920];

for (const { title, items } of SCREENS) {
  for (const item of items) {
    test(`${title}: ${item.frame} ${item.name}`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(item.href);
      await page.waitForLoadState("networkidle");

      const axe = await new AxeBuilder({ page })
        // The lo-fi landing page and the website preview keep Figma's placeholder colours.
        .exclude("[data-site-preview]")
        .withTags(["wcag2a", "wcag2aa"])
        .disableRules(["color-contrast"])
        .analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);

      for (const width of SIZES) {
        await page.setViewportSize({ width, height: 800 });
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(extra, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
      }
      expect(problems).toEqual([]);
    });
  }
}
