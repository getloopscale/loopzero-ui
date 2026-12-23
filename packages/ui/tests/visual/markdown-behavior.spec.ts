/**
 * Text without a break in it, in a real browser: a model answers with long links and wide tables,
 * and on a phone they must not make the page scroll sideways.
 */
import { join } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { build } from "esbuild";

const ENTRY = `
import { createRoot } from "react-dom/client";
import { ChatMessageResponse } from "./src/components/composites/chat-message/index.ts";
import { Markdown } from "./src/components/composites/markdown/index.ts";

window.show = (source, chat) => createRoot(document.getElementById("root")).render(
  chat ? <div style={{ display: "flex" }}><ChatMessageResponse text={source} /></div> : <Markdown source={source} />,
);
`;

const URL = `https://example.com/${"a-long-path-segment-".repeat(8)}`;
const WORD = "averyveryverylongunbrokenidentifier".repeat(3);
const TABLE = `| ${"Column | ".repeat(9)}\n|${"---|".repeat(9)}\n| ${"some-value | ".repeat(9)}`;

let script = "";

declare global {
  interface Window {
    show(source: string, chat: boolean): void;
  }
}

test.use({ viewport: { width: 390, height: 844 } });

test.beforeAll(async () => {
  const result = await build({
    stdin: { contents: ENTRY, loader: "tsx", resolveDir: join(import.meta.dirname, "../..") },
    bundle: true,
    write: false,
    format: "iife",
    jsx: "automatic",
    external: ["mermaid", "shiki", "katex"],
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });
  script = result.outputFiles[0]?.text ?? "";
});

async function show(page: Page, source: string, chat: boolean) {
  await page.setContent('<div id="root"></div>');
  await page.addStyleTag({ path: join(import.meta.dirname, "../../dist/components.css") });
  await page.addScriptTag({ content: script });
  await page.evaluate(([text, inChat]) => window.show(text, inChat), [source, chat] as const);
}

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const CASES = {
  paragraph: { source: `See ${URL} for more.`, selector: "p a" },
  heading: { source: `# ${WORD}`, selector: "h1" },
  "list item": { source: `- ${WORD}`, selector: "li" },
  quote: { source: `> ${WORD}`, selector: "blockquote" },
  "inline code": { source: `Run \`${WORD}\``, selector: "p code" },
  table: { source: TABLE, selector: "table" },
};

for (const chat of [false, true]) {
  for (const [name, { source, selector }] of Object.entries(CASES)) {
    test(`${chat ? "a chat answer" : "markdown"} keeps a long ${name} on the page`, async ({
      page,
    }) => {
      await show(page, source, chat);
      await expect(page.locator(selector).first()).toBeVisible();
      expect(await sideways(page)).toBeLessThanOrEqual(0);
    });
  }
}

test("the keyboard scrolls a table wider than the page", async ({ page }) => {
  await show(page, TABLE, false);
  const region = page.getByRole("region");
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});
