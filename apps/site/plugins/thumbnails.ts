import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, type CDPSession, chromium, type Page } from "@playwright/test";
import type { PreviewTheme } from "../src/preview-messages";
import type { CatalogItem } from "../src/stories";

const ORIGIN = "http://thumbnails.localhost";
const AT_ONCE = 4;
const SIZE = { width: 480, height: 300 };
const MODES = ["light", "dark"] as const;

/** The example to show, for a component whose first one says little in a small picture. */
const EXAMPLES: Record<string, string> = { "bot-face": "ShapesAndColors" };

/** Components whose first button is pressed before the picture, because they show little until then. */
const PRESSED = new Set([
  "agent-profile",
  "approval-mode-selector",
  "delete-bot-button",
  "dialog",
  "dropdown-menu",
  "model-effort-picker",
  "model-selector",
  "permission-modal",
  "select",
  "sheet",
  "work-log",
]);

const STYLE = `
  html, body { overflow: hidden; }
  #root > div { min-height: 100vh; display: flex; flex-direction: column; align-items: safe center; justify-content: safe center; }
  #root > div.pressed { justify-content: flex-start; padding-top: 40px; }
  #root > div > * { max-width: 100%; }
  :focus-visible { outline: none !important; box-shadow: none !important; }
`;

/** Takes a light and a dark picture of one example of each component, from the built site. */
export async function takeThumbnails(site: string, items: CatalogItem[]) {
  await mkdir(join(site, "thumbnails"), { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const waiting = [...items];
    await Promise.all(
      Array.from({ length: AT_ONCE }, async () => {
        const page = await openTab(browser, site);
        const session = await page.context().newCDPSession(page);
        for (let item = waiting.shift(); item; item = waiting.shift()) {
          try {
            await show(page, item);
            await takePair(page, session, join(site, "thumbnails", item.name));
          } catch (cause) {
            throw new Error(`No picture of ${item.name}`, { cause });
          }
        }
      }),
    );
  } finally {
    await browser.close();
  }
}

async function openTab(browser: Browser, site: string): Promise<Page> {
  const context = await browser.newContext({
    viewport: SIZE,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === ORIGIN
      ? route.fulfill({ path: join(site, url.pathname) })
      : route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  return page;
}

async function show(page: Page, item: CatalogItem) {
  const example = EXAMPLES[item.name];
  const query = new URLSearchParams({ story: item.path, ...(example && { demo: example }) });
  await page.goto(`${ORIGIN}/preview.html?${query}`, { waitUntil: "networkidle" });
  await page
    .locator("#root > div > *, [role=dialog], ol > li")
    .first()
    .waitFor({ state: "attached" });
  const pressed = PRESSED.has(item.name);
  await page.evaluate(arrange, pressed);
  await page.addStyleTag({ content: STYLE });
  if (!pressed) return;
  await page.locator("#root button").first().click();
  await page.waitForTimeout(300);
}

async function takePair(page: Page, session: CDPSession, file: string) {
  for (const mode of MODES) {
    const message: PreviewTheme = { kind: "preview-theme", theme: "loopscale", mode };
    await page.evaluate((data) => window.postMessage(data, window.location.origin), message);
    await page.locator(`html[data-mode=${mode}]`).waitFor();
    await page.waitForTimeout(100);
    const picture = await session.send("Page.captureScreenshot", { format: "webp", quality: 80 });
    await writeFile(`${file}-${mode}.webp`, Buffer.from(picture.data, "base64"));
  }
}

/** Runs in the page. Centering would squeeze a wide component, and a tiny one would be lost. */
function arrange(pressed: boolean) {
  document.querySelector("#root > div")?.classList.toggle("pressed", pressed);
  for (const child of document.querySelectorAll<HTMLElement>("#root > div > *")) {
    child.style.minWidth = `${Math.min(child.offsetWidth, 340)}px`;
    if (!pressed && child.offsetWidth < 200 && child.offsetHeight < 60) child.style.zoom = "1.6";
  }
}
