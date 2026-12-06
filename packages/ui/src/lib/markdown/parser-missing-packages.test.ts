/**
 * The Markdown parser loads its packages with dynamic `import()`, and all of them are optional
 * peers, so `npm i loopzero-ui` alone does not install them. When one is missing the safe
 * parser falls back to the raw text, and it used to do so silently: an app showed `###` and
 * `**` on screen with an empty console. These tests make two of the packages unresolvable and
 * check that the developer is told, once, which ones to install.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("mdast-util-gfm", () => {
  throw new Error("Cannot find module 'mdast-util-gfm'");
});
vi.mock("hast-util-sanitize", () => {
  throw new Error("Cannot find module 'hast-util-sanitize'");
});

describe("parseMarkdownToReactSafe with parser packages missing", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // The warning is once per module instance, so each test gets a fresh one.
    vi.resetModules();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
    vi.unstubAllEnvs();
  });

  it("still renders the source as text", async () => {
    const { parseMarkdownToReactSafe } = await import("./parser.js");
    const html = renderToStaticMarkup(await parseMarkdownToReactSafe("### Title"));

    expect(html).toContain("### Title");
  });

  it("warns once, naming the missing packages and the install command", async () => {
    const { parseMarkdownToReactSafe } = await import("./parser.js");

    await parseMarkdownToReactSafe("### Title");
    await parseMarkdownToReactSafe("**again**");

    expect(warn).toHaveBeenCalledTimes(1);
    const message = String(warn.mock.calls[0]?.[0]);
    expect(message).toContain("mdast-util-gfm");
    expect(message).toContain("hast-util-sanitize");
    expect(message).not.toContain("mdast-util-from-markdown");
    expect(message).toContain("npm i mdast-util-gfm hast-util-sanitize");
  });

  it("stays quiet in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const { parseMarkdownToReactSafe } = await import("./parser.js");

    await parseMarkdownToReactSafe("### Title");

    expect(warn).not.toHaveBeenCalled();
  });
});
