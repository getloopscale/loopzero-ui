import { expect, test } from "@playwright/test";

test("the sample run goes on after an approval", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByText("now loads in 180 ms")).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the live screen opens in the ${colorScheme} mode of the visitor`, async ({ browser }) => {
    const page = await browser.newPage({ colorScheme });
    // The frame starts late, as on a slow connection: the page has already told it the mode by then.
    await page.route(/\/assets\/preview-.*\.js/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });
    await page.goto("/");
    const frame = page.locator('iframe[title="Bot team screen"]');
    await frame.scrollIntoViewIfNeeded();
    const screen = frame.contentFrame();
    await expect(screen.getByText("Quill").first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-mode", colorScheme);
    await expect(screen.locator("html")).toHaveAttribute("data-mode", colorScheme);
    await page.close();
  });
}

test("a search in the gallery leads to the component's page", async ({ page }) => {
  await page.goto("/components/");
  await page.getByLabel("Search components").fill("bots roster");
  await page.getByRole("link", { name: "BotRoster" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "BotRoster" })).toBeVisible();
  await expect(page.frameLocator("iframe").first().getByText("Scout").first()).toBeVisible();
});

test("the pictures of the gallery take the theme of the page", async ({ page }) => {
  await page.goto("/components/");
  const picture = page.frameLocator("main iframe").first().locator("html");
  await page.getByRole("button", { name: /^Theme/ }).click();
  await page.getByRole("menuitemradio", { name: /^Gruvbox/ }).click();
  await expect(picture).toHaveAttribute("data-theme", "gruvbox");
  const colorOf = (root: HTMLElement) => getComputedStyle(root).getPropertyValue("--background");
  expect(await picture.evaluate(colorOf)).toBe(await page.locator("html").evaluate(colorOf));
});

test("a theme brings its own font", async ({ page }) => {
  await page.goto("/components/");
  await page.getByRole("button", { name: /^Theme/ }).click();
  await page.getByRole("menuitemradio", { name: /^Catppuccin/ }).click();
  const loaded = () =>
    page.evaluate(() =>
      [...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family),
    );
  await expect.poll(loaded).toContain("Nunito");
  expect(await loaded()).not.toContain("Figtree");
});

test("the themes section shows the code of the theme on the page", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Themes" });
  await section.getByRole("button", { name: "Gruvbox" }).click();
  await expect(section.getByText("themes={[gruvbox]}")).toBeVisible();
});

// In parts that run side by side: each picture is a page of its own, and there are over 150.
const PARTS = 3;
test.describe("the gallery", () => {
  test.describe.configure({ mode: "parallel", timeout: 60_000 });
  for (let part = 0; part < PARTS; part++) {
    test(`every card draws its picture, part ${part + 1} of ${PARTS}`, async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      await page.goto("/components/");
      const pictures = page.locator("main iframe");
      const count = await pictures.count();
      expect(count).toBeGreaterThan(100);
      const last = Math.floor((count * (part + 1)) / PARTS);
      for (let index = Math.floor((count * part) / PARTS); index < last; index++) {
        const picture = pictures.nth(index);
        await picture.scrollIntoViewIfNeeded();
        await expect(picture).toHaveCSS("opacity", "1");
      }
      expect(problems).toEqual([]);
    });
  }
});

test("an old link to a component leads to its page", async ({ page }) => {
  await page.goto("/?component=badge#components");
  await expect(page).toHaveURL(/\/components\/badge\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Badge" })).toBeVisible();
});

test("the page of a component lists the props of its parts", async ({ page }) => {
  await page.goto("/components/dialog/");
  const props = page.getByRole("table", { name: "Props of Dialog.Content" });
  await expect(props.getByRole("cell", { name: "hideCloseButton" })).toBeVisible();
});

test("the page of a component marks the props it cannot work without", async ({ page }) => {
  await page.goto("/components/bot-roster/");
  const bots = page.getByRole("row", { name: /^bots Required/ });
  await expect(bots).toContainText("BotSummary[]");
});

test("the page of a component joins the types a prop has in its variants", async ({ page }) => {
  await page.goto("/components/sidebar/");
  const as = page.getByRole("row", { name: /^as / });
  await expect(as).toContainText('"a" | "button"');
  await expect(as).not.toContainText("Required");
});
