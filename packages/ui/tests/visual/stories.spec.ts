/**
 * Every story, in both modes, compared with a committed screenshot. The stories render the real
 * components with the package's own stylesheet, so a change to an icon, a font or a bar shows here;
 * `theme-matrix.spec.ts` covers the theme tokens on inline HTML and cannot see it.
 *
 * It reads the Ladle build, so run `pnpm ladle:build` first. A new story has no baseline and fails
 * until `pnpm quality:visual:update` writes one.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const meta = JSON.parse(
  readFileSync(join(import.meta.dirname, "../../build/meta.json"), "utf8"),
) as { stories: Record<string, unknown> };

// These never stand still long enough to compare.
const MOVING = new Set([
  // Adds a line every 300 ms. The other stories of the component show the same look.
  "primitives--code--buildlogstream--following",
]);
// What a story draws after the page has settled. A baseline written before it would be wrong.
const LATE: Record<string, string> = {
  "composites--display--markdownblocks--diagrams": "[data-loopzero-mermaid] svg",
};
const stories = Object.keys(meta.stories)
  .filter((story) => !MOVING.has(story))
  .sort();

// A story shows the same on every machine: a request to any other host fails.
test.use({
  launchOptions: { args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"] },
});

for (const story of stories) {
  test(story, async ({ page }) => {
    // Dates, relative times and elapsed counters read the same on every run.
    await page.clock.setFixedTime(new Date("2026-01-15T12:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const mode of ["light", "dark"] as const) {
      await page.goto(`/?story=${story}&mode=preview&theme=${mode}`, { waitUntil: "networkidle" });
      await page.locator("html[data-storyloaded]").waitFor();
      if (LATE[story]) await page.locator(LATE[story]).waitFor();
      await page.evaluate(() => document.fonts.ready);
      // A release changes the number and nothing else on the page.
      await page.evaluate(() => {
        for (const version of document.querySelectorAll("[data-package-version]"))
          version.textContent = "0.0.0";
      });

      await expect.soft(page).toHaveScreenshot(`${story}-${mode}.png`, {
        fullPage: true,
        // The config's allowance of 200 pixels is larger than a whole icon.
        maxDiffPixels: 0,
      });
      // A whole page also has to work on a phone.
      if (!story.startsWith("screens--")) continue;
      await page.setViewportSize({ width: 400, height: 800 });
      await expect.soft(page).toHaveScreenshot(`${story}-${mode}-400px.png`, {
        fullPage: true,
        maxDiffPixels: 0,
      });
      await page.setViewportSize({ width: 1280, height: 720 });
    }
  });
}
