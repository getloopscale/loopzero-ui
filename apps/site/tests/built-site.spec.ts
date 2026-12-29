import { expect, test } from "@playwright/test";

test("the sample run goes on after an approval", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByText("now loads in 180 ms")).toBeVisible();
});

test("a link opens the component it names", async ({ page }) => {
  await page.goto("/?component=badge#components");
  await expect(page.getByRole("heading", { name: "Badge", exact: true })).toBeVisible();
  const example = page.frameLocator("#components iframe").locator("#root");
  await expect(example).not.toBeEmpty();
});
