/**
 * The resizable panes in a real browser: the arrow keys move the separator, a panel stops at its
 * maximum, and the layout saved under an id comes back after a reload. happy-dom computes no
 * layout (every element measures 0), so these cannot run in the unit suite.
 *
 * The page is the component from `src/`, bundled by esbuild with React, and served from a
 * made-up origin through `page.route`, because `localStorage` is not available on `about:blank`.
 */
import { join } from "node:path";

import { expect, test } from "@playwright/test";
import { build } from "esbuild";

const ORIGIN = "http://loopzero-ui.test";

const ENTRY = `
import { createRoot } from "react-dom/client";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  useDefaultLayout,
} from "./src/components/primitives/resizable/index.ts";

function Workbench() {
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ id: "workbench" });
  return (
    <ResizablePanelGroup
      id="workbench"
      defaultLayout={defaultLayout}
      onLayoutChanged={onLayoutChanged}
      style={{ width: 1000, height: 300 }}
    >
      <ResizablePanel id="side" defaultSize="20" minSize="10" maxSize="40">side</ResizablePanel>
      <ResizableHandle aria-label="Resize side bar" />
      <ResizablePanel id="agent" minSize={200}>agent</ResizablePanel>
    </ResizablePanelGroup>
  );
}

createRoot(document.getElementById("root")).render(<Workbench />);
`;

let script = "";

test.beforeAll(async () => {
  const result = await build({
    stdin: { contents: ENTRY, loader: "tsx", resolveDir: join(import.meta.dirname, "../..") },
    bundle: true,
    write: false,
    format: "iife",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });
  script = result.outputFiles[0]?.text ?? "";
});

test.beforeEach(async ({ page }) => {
  await page.route(`${ORIGIN}/**`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><body><div id="root"></div><script>${script}</script></body></html>`,
    }),
  );
});

const valueNow = async (page: import("@playwright/test").Page) =>
  Number(
    await page.getByRole("separator", { name: "Resize side bar" }).getAttribute("aria-valuenow"),
  );

test("the arrow keys move the separator and stop at the panel's maximum", async ({ page }) => {
  await page.goto(`${ORIGIN}/`);
  const handle = page.getByRole("separator", { name: "Resize side bar" });
  await expect(handle).toHaveAttribute("aria-valuenow", /\d/);
  const start = await valueNow(page);

  await handle.focus();
  await page.keyboard.press("ArrowRight");
  expect(await valueNow(page)).toBeGreaterThan(start);

  for (let i = 0; i < 50; i++) await page.keyboard.press("ArrowRight");
  expect(await valueNow(page)).toBe(40);
  await expect(handle).toHaveAttribute("aria-valuemax", "40");
});

test("the agent panel keeps its pixel minimum when the side bar grows", async ({ page }) => {
  await page.goto(`${ORIGIN}/`);
  await page.getByRole("separator", { name: "Resize side bar" }).focus();
  for (let i = 0; i < 50; i++) await page.keyboard.press("ArrowRight");

  const agentWidth = await page
    .getByText("agent")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(agentWidth).toBeGreaterThanOrEqual(200);
});

test("the layout saved under its id comes back after a reload", async ({ page }) => {
  await page.goto(`${ORIGIN}/`);
  await page.getByRole("separator", { name: "Resize side bar" }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
  const moved = await valueNow(page);
  await expect
    .poll(() => page.evaluate(() => Object.keys(localStorage).join(",")))
    .toContain("workbench");

  await page.reload();
  await expect(page.getByRole("separator", { name: "Resize side bar" })).toHaveAttribute(
    "aria-valuenow",
    String(moved),
  );
});
