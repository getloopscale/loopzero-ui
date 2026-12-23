/**
 * Tailwind writes `ring-*` and `shadow-*` in one `box-shadow` list. A list with an invalid entry is
 * dropped whole by the browser, so an elevation token that is not a shadow takes the focus ring
 * with it.
 */
import { join } from "node:path";
import { expect, test } from "@playwright/test";

for (const token of ["sm", "md", "lg", "glow", "glow-strong"]) {
  test(`a control with shadow-${token} keeps its focus ring`, async ({ page }) => {
    await page.setContent('<button type="button">Save</button>');
    await page.addStyleTag({ path: join(import.meta.dirname, "../../src/styles/tokens.css") });
    await page.addStyleTag({
      content: `button:focus { box-shadow: 0 0 0 2px rgb(1, 2, 3), var(--shadow-${token}) }`,
    });
    const button = page.getByRole("button");
    await button.focus();
    const shadow = await button.evaluate((element) => getComputedStyle(element).boxShadow);
    expect(shadow).toContain("rgb(1, 2, 3)");
  });
}
