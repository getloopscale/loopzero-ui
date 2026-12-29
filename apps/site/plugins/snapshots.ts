import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "@playwright/test";
import type { CatalogItem } from "../src/stories";

const ORIGIN = "http://snapshots.localhost";
const AT_ONCE = 4;
const SIZE = { width: 480, height: 300 };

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

/**
 * Saves the HTML that one example of each component draws, from the built site. The gallery shows
 * them in frames. They run no script, and their colors come from the theme set on `<html>`. They are
 * text files because the host adds scripts of its own to every HTML page it serves.
 */
export async function takeSnapshots(site: string, items: CatalogItem[]) {
  await mkdir(join(site, "snapshots"), { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const [first] = items;
    if (!first) throw new Error("The catalog has no component");
    const themes = await openTab(browser, site);
    await show(themes, first);
    await writeFile(
      join(site, "snapshots", "themes.css"),
      (await themes.locator("#loopzero-ui-theme-vars").textContent()) ?? "",
    );
    const waiting = [...items];
    await Promise.all(
      Array.from({ length: AT_ONCE }, async () => {
        const page = await openTab(browser, site);
        for (let item = waiting.shift(); item; item = waiting.shift()) {
          try {
            await show(page, item);
            await writeFile(
              join(site, "snapshots", `${item.name}.txt`),
              await page.evaluate(serialize, STYLE),
            );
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

/** Runs in the page. Centering would squeeze a wide component, and a tiny one would be lost. */
function arrange(pressed: boolean) {
  document.querySelector("#root > div")?.classList.toggle("pressed", pressed);
  for (const child of document.querySelectorAll<HTMLElement>("#root > div > *")) {
    child.style.minWidth = `${Math.min(child.offsetWidth, 340)}px`;
    if (!pressed && child.offsetWidth < 200 && child.offsetHeight < 60) child.style.zoom = "1.6";
  }
}

/** Runs in the page. What a person typed, drew or scrolled is not in the HTML until it is put there. */
function serialize(style: string): string {
  for (const field of document.querySelectorAll("input")) {
    if (field.type === "checkbox" || field.type === "radio") {
      field.toggleAttribute("checked", field.checked);
    } else if (field.type !== "file") field.setAttribute("value", field.value);
  }
  for (const field of document.querySelectorAll("textarea")) field.textContent = field.value;
  for (const option of document.querySelectorAll("option")) {
    option.toggleAttribute("selected", option.selected);
  }
  for (const canvas of document.querySelectorAll("canvas")) {
    const image = document.createElement("img");
    image.src = canvas.toDataURL();
    image.className = canvas.className;
    image.style.cssText = canvas.style.cssText;
    canvas.replaceWith(image);
  }
  for (const element of document.querySelectorAll<HTMLElement>("body *")) {
    element.removeAttribute("autofocus");
    if (element.scrollTop > 0) element.dataset.scrollTop = String(element.scrollTop);
  }
  for (const node of document.querySelectorAll("script, #loopzero-ui-theme-vars")) node.remove();
  const sheets = [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => {
    const { pathname } = new URL((link as HTMLLinkElement).href);
    return `<link rel="stylesheet" href="${pathname}">`;
  });
  const styles = [...document.head.querySelectorAll("style")].map((node) => node.outerHTML);
  return [
    '<!doctype html><html lang="en" data-snapshot><head><meta charset="utf-8">',
    '<meta name="robots" content="noindex"><title>Component picture</title>',
    ...sheets,
    '<link rel="stylesheet" href="/snapshots/themes.css">',
    ...styles,
    styles.some((text) => text.includes(style)) ? "" : `<style>${style}</style>`,
    `</head>${document.body.outerHTML}</html>`,
  ].join("");
}
