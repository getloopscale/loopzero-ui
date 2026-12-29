/**
 * A chat thread that follows its end, in a real browser: happy-dom computes no layout, so nothing
 * here can run in the unit suite. The page is the component from `src/`, bundled by esbuild.
 */
import { join } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { build } from "esbuild";

const ENTRY = `
import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ChatThread } from "./src/components/primitives/chat-thread/index.ts";

const text = (n) => "Message " + n + ". " + "Some words to fill the line. ".repeat(1 + (n * 7) % 12);

function App({ virtualized, count }) {
  const [older, setOlder] = useState(0);
  const [added, setAdded] = useState([]);
  window.append = (body) => flushSync(() => setAdded((all) => [...all, body]));
  window.write = (body) => flushSync(() => setAdded((all) => [...all.slice(0, -1), body]));
  window.prepend = (n) => flushSync(() => setOlder(n));
  return (
    <ChatThread stickToBottom virtualized={virtualized} className="thread">
      {Array.from({ length: older }, (_, i) => <p key={"older" + i}>{"Older " + i}</p>)}
      {Array.from({ length: count }, (_, i) => <p key={"m" + i}>{text(i)}</p>)}
      {added.map((body, i) => <p key={"added" + i}>{body}</p>)}
    </ChatThread>
  );
}

window.start = (props) => createRoot(document.getElementById("root")).render(<App {...props} />);
`;

const STYLE = `
  p { margin: 0; font: 16px/24px monospace }
  .thread { display: flex; flex-direction: column; position: relative; width: 500px; height: 400px }
  [role=log] { flex: 1; min-height: 0; overflow-y: auto }
  .relative { position: relative }
  .flex.gap-6 { display: flex; flex-direction: column; gap: 24px }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden }
  button { position: absolute; bottom: 8px }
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

declare global {
  interface Window {
    start(props: { virtualized: boolean; count: number }): void;
    append(body: string): void;
    write(body: string): void;
    prepend(count: number): void;
  }
}

async function open(page: Page, props: { virtualized: boolean; count: number }) {
  await page.setContent(`<style>${STYLE}</style><div id="root"></div>`);
  await page.addScriptTag({ content: script });
  await page.evaluate((p) => window.start(p), props);
  await expect(page.getByRole("log")).toBeVisible();
}

const fromEnd = (page: Page) =>
  page
    .getByRole("log")
    .evaluate((log) => Math.round(log.scrollHeight - log.clientHeight - log.scrollTop));
const jump = (page: Page) => page.getByRole("button", { name: "Jump to latest" });
const spoken = (page: Page) => page.locator("[aria-live=polite] > p");

/** Write an answer word by word, the way a model does. */
async function stream(page: Page, words: number) {
  await page.evaluate(() => window.append("Answer:"));
  await page.evaluate(async (total) => {
    let body = "Answer:";
    for (let i = 0; i < total; i++) {
      body += ` word${i}`;
      window.write(body);
      await new Promise((resolve) => setTimeout(resolve, 8));
    }
  }, words);
}

for (const virtualized of [false, true]) {
  test.describe(virtualized ? "virtualized" : "every message in the page", () => {
    test.beforeEach(({ page }) => open(page, { virtualized, count: virtualized ? 2000 : 30 }));

    test("opens at the end and stays there while an answer is written", async ({ page }) => {
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      await stream(page, 120);
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      // The announcement of the finished answer repeats its text.
      const answer = page.locator("[role=log] p:not(.sr-only p)", { hasText: "word119" });
      await expect(answer).toBeInViewport();
      await expect(jump(page)).toHaveCount(0);
    });

    test("does not make the page around it scroll", async ({ page }) => {
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("stops when the reader scrolls up, and the button goes back", async ({ page }) => {
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      await page.getByRole("log").hover();
      await page.mouse.wheel(0, -300);
      await expect(jump(page)).toBeVisible();
      await page.waitForTimeout(400);
      const reading = await page.getByRole("log").evaluate((log) => log.scrollTop);
      await stream(page, 80);
      expect(await page.getByRole("log").evaluate((log) => log.scrollTop)).toBeCloseTo(reading, -1);

      await jump(page).click();
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      await expect(jump(page)).toHaveCount(0);
      await expect(page.getByRole("log")).toBeFocused();
      await stream(page, 40);
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
    });

    test("follows an answer that starts right after the click on the button", async ({ page }) => {
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      await page.getByRole("log").hover();
      await page.mouse.wheel(0, -300);
      await expect(jump(page)).toBeVisible();
      await page.waitForTimeout(400);

      // One task, so the answer is there before the browser reports the scroll of the click.
      await jump(page).evaluate((button: HTMLButtonElement) => {
        button.click();
        window.append("Answer: ".repeat(60));
      });
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      await stream(page, 40);
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
      await expect(jump(page)).toHaveCount(0);
    });

    test("follows again when the reader comes back to the end", async ({ page }) => {
      await page.getByRole("log").focus();
      await page.keyboard.press("PageUp");
      await expect(jump(page)).toBeVisible();
      await page.keyboard.press("End");
      await expect(jump(page)).toHaveCount(0);
      await stream(page, 40);
      await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1);
    });
  });
}

test("a long conversation keeps only the messages near the view in the page", async ({ page }) => {
  await open(page, { virtualized: true, count: 2000 });
  await expect(page.getByText("Message 1999.")).toBeInViewport();
  expect(await page.locator("[data-index]").count()).toBeLessThan(40);
});

test("a virtualized thread reads out each new message once, when it is complete", async ({
  page,
}) => {
  await open(page, { virtualized: true, count: 2000 });
  await stream(page, 60);
  await expect(spoken(page)).toHaveCount(1);
  await expect(spoken(page)).toContainText("word59");

  // Old messages that come into view are not news.
  await page.getByRole("log").evaluate((log) => {
    log.scrollTop = 0;
  });
  await expect(page.getByText("Message 0.")).toBeInViewport();
  await page.evaluate(() => window.prepend(5));
  await page.waitForTimeout(1000);
  await expect(spoken(page)).toHaveCount(1);

  // A message that arrives while reading something far away is read out as well.
  await page.evaluate(() => window.append("Something new"));
  await expect(spoken(page)).toHaveCount(2);
  await expect(spoken(page).last()).toHaveText("Something new");
});
