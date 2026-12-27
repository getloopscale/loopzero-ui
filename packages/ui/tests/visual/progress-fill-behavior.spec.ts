/**
 * How much of a bar is filled, in a real browser. The page has no class of the package: an app whose
 * Tailwind does not scan `loopzero-ui` gets the same, and a bar there must not read as full.
 */
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { build } from "esbuild";

const ENTRY = `
import { createRoot } from "react-dom/client";
import { ContextWindowBar } from "./src/components/primitives/context-window-bar/index.ts";
import { CostMeter } from "./src/components/primitives/cost-meter/index.ts";
import { Progress } from "./src/components/primitives/progress/index.ts";
import { ProgressChecklist } from "./src/components/primitives/progress-checklist/index.ts";

const bars = {
  Progress: <Progress value={40} />,
  CostMeter: <CostMeter cost={0.4} budget={1} />,
  ContextWindowBar: <ContextWindowBar used={40} total={100} />,
  ProgressChecklist: (
    <ProgressChecklist steps={[{ id: "a", label: "Build", status: "running", progress: 0.4 }]} />
  ),
};
window.show = (name) => createRoot(document.getElementById("root")).render(bars[name]);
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

for (const name of ["Progress", "CostMeter", "ContextWindowBar", "ProgressChecklist"]) {
  test(`${name} fills 40% of its track without the package's classes`, async ({ page }) => {
    await page.setContent('<!doctype html><div id="root" style="width: 500px"></div>');
    await page.addScriptTag({ content: script });
    await page.evaluate((bar) => (window as unknown as { show(n: string): void }).show(bar), name);

    const track = page.getByRole("progressbar");
    await expect(track).toBeAttached();
    const filled = await track.evaluate((element) => {
      const outer = element.getBoundingClientRect();
      const fill = (element.firstElementChild as HTMLElement).getBoundingClientRect();
      return (fill.right - outer.left) / outer.width;
    });

    expect(filled).toBeCloseTo(0.4, 2);
  });
}

test("the fill starts at the right in a right-to-left page", async ({ page }) => {
  await page.setContent(
    '<!doctype html><html dir="rtl"><div id="root" style="width: 500px"></div>',
  );
  await page.addStyleTag({ path: join(import.meta.dirname, "../../dist/components.css") });
  await page.addScriptTag({ content: script });
  await page.evaluate(() => (window as unknown as { show(n: string): void }).show("Progress"));

  const track = page.getByRole("progressbar");
  await expect(track).toBeVisible();
  const filled = await track.evaluate((element) => {
    const outer = element.getBoundingClientRect();
    const fill = (element.firstElementChild as HTMLElement).getBoundingClientRect();
    return (outer.right - fill.left) / outer.width;
  });

  expect(filled).toBeCloseTo(0.4, 2);
});
