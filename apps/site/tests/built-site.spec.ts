import { expect, test } from "@playwright/test";

test("the sample run goes on after an approval", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByText("now loads in 180 ms")).toBeVisible();
});

test("a search in the gallery leads to the component's page", async ({ page }) => {
  await page.goto("/components/");
  await page.getByLabel("Search components").fill("bots roster");
  await page.getByRole("link", { name: "BotRoster" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "BotRoster" })).toBeVisible();
  await expect(page.frameLocator("iframe").getByText("Scout").first()).toBeVisible();
});

test("every card of the gallery has its two pictures", async ({ page, request }) => {
  await page.goto("/components/");
  const pictures = await page
    .locator("main img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("src") ?? ""));
  const missing: string[] = [];
  for (const picture of pictures) {
    const response = await request.get(picture);
    if (response.headers()["content-type"] !== "image/webp") missing.push(picture);
  }
  expect(pictures.length).toBeGreaterThan(0);
  expect(missing).toEqual([]);
});

test("an old link to a component leads to its page", async ({ page }) => {
  await page.goto("/?component=badge#components");
  await expect(page).toHaveURL(/\/components\/badge\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Badge" })).toBeVisible();
});
