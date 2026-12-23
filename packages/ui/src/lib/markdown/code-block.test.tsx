import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../i18n/i18n-provider.js";
import { CodeBlock } from "./code-block.js";

describe("CodeBlock — shape + a11y", () => {
  it("renders the language label", () => {
    render(<CodeBlock code="const x = 1;" language="typescript" />);
    expect(screen.getByText("typescript")).toBeInTheDocument();
  });

  it("falls back to 'text' label when no language", () => {
    render(<CodeBlock code="hello" />);
    expect(screen.getByText("text")).toBeInTheDocument();
  });

  it("renders the source code in the <code> element", () => {
    render(<CodeBlock code="const x = 42;" language="ts" />);
    expect(screen.getByText("const x = 42;")).toBeInTheDocument();
  });
});

describe("CodeBlock — copy interaction", () => {
  it("flips the button label to 'Copied' after click (when clipboard API resolves)", async () => {
    // happy-dom ships a working `navigator.clipboard.writeText` that resolves.
    //
    // B-305 — this assertion used to race two clocks it had no control over, and lost roughly one
    // full-suite run in eight.
    //
    // `code-block.tsx` shows both. The handler sets `copied` and then
    // `setTimeout(() => setCopied(false), 2000)`, so the label exists for TWO seconds. The render
    // effect calls `getHighlighter`, which does `await import("shiki")` — module-cached, so whichever
    // test mounts a CodeBlock first in a worker pays for the whole grammar load. When that cost lands
    // between the click and the query, the label has already reverted, and the failure reads `Unable
    // to find an element with the text: /copied/i` — a query that matched nothing, which says nothing
    // about WHY. It is not a timeout: waiting longer cannot help, because the thing being waited for
    // stopped existing.
    //
    // Two changes, neither of them a longer window. No `language`, so the effect returns at
    // `if (!language) return` and the shiki import never happens — highlighting is not what this test
    // is about. And the assertion reads `aria-label`, which IS the state
    // (`copied ? "Copied" : "Copy code"`), so a failure prints the value it found instead of
    // reporting an absence.
    const user = userEvent.setup();
    render(<CodeBlock code="hello world" />);
    const button = screen.getByRole("button", { name: /copy/i });
    expect(button).toHaveAttribute("aria-label", "Copy code");

    await user.click(button);

    await waitFor(() => {
      expect(button).toHaveAttribute("aria-label", "Copied");
    });
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("does not throw when clipboard.writeText rejects (graceful degradation)", async () => {
    // Stub writeText to reject; the handler must swallow the error.
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    const originalDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      writable: true,
      configurable: true,
    });

    const user = userEvent.setup();
    render(<CodeBlock code="x" />);
    const button = screen.getByRole("button", { name: /copy/i });
    await expect(user.click(button)).resolves.not.toThrow();

    if (originalDescriptor) {
      Object.defineProperty(navigator, "clipboard", originalDescriptor);
    }
  });
});

describe("CodeBlock: dark mode token colors", () => {
  // Shiki is asked for two themes with `defaultColor: "light"`: each token gets the light color
  // inline and the dark one as `--shiki-dark`, and switching is left to the page's CSS. The
  // rule lives in tokens.css, which styles.css, styles-v3-legacy.css and preset.css all import.
  const tokensCss = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "..", "..", "styles", "tokens.css"),
    "utf-8",
  );

  afterEach(() => {
    document.documentElement.classList.remove("dark");
    for (const el of document.head.querySelectorAll("style[data-test-tokens]")) el.remove();
  });

  async function renderHighlighted(): Promise<HTMLElement[]> {
    const style = document.createElement("style");
    style.setAttribute("data-test-tokens", "");
    style.textContent = tokensCss;
    document.head.append(style);
    const { container } = render(<CodeBlock code={"const answer = 42;"} language="ts" />);
    await waitFor(() => expect(container.querySelector(".shiki")).not.toBeNull(), {
      timeout: 15000,
    });
    const tokens = [...container.querySelectorAll<HTMLElement>(".shiki span[style]")].filter(
      (span) => span.style.getPropertyValue("--shiki-dark") !== "",
    );
    // Without a token whose dark color differs from its light one, the assertions below
    // would pass for want of a difference.
    expect(
      tokens.some(
        (span) => span.style.color.toLowerCase() !== span.style.getPropertyValue("--shiki-dark"),
      ),
    ).toBe(true);
    return tokens;
  }

  it("uses the dark theme's color for every token under .dark", async () => {
    const tokens = await renderHighlighted();
    document.documentElement.classList.add("dark");

    for (const span of tokens) {
      expect(getComputedStyle(span).color.toLowerCase()).toBe(
        span.style.getPropertyValue("--shiki-dark").toLowerCase(),
      );
    }
  }, 20000);

  it("keeps the light theme's color without .dark", async () => {
    const tokens = await renderHighlighted();

    for (const span of tokens) {
      expect(getComputedStyle(span).color.toLowerCase()).toBe(span.style.color.toLowerCase());
    }
  }, 20000);
});

describe("CodeBlock: states and access", () => {
  it("says when the copy failed", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("no"));
    render(<CodeBlock code="x" />);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await screen.findByRole("button", { name: "Copy failed" })).toBeInTheDocument();
    writeText.mockRestore();
  });

  it("has one tab stop for the code, in a named region", async () => {
    const { container } = render(<CodeBlock code="const a = 1;" language="ts" />);
    const region = screen.getByRole("region", { name: "Code in ts" });
    expect(region).toHaveAttribute("tabindex", "0");
    await waitFor(() => expect(container.querySelector(".shiki")).not.toBeNull(), {
      timeout: 15000,
    });
    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  }, 20000);

  it("drops the old highlighting when the language is not a known one", async () => {
    const { container, rerender } = render(<CodeBlock code="const a = 1;" language="ts" />);
    await waitFor(() => expect(container.querySelector(".shiki")).not.toBeNull(), {
      timeout: 15000,
    });
    rerender(<CodeBlock code="puts 1" language="not-a-language" />);
    await waitFor(() => expect(container.querySelector(".shiki")).toBeNull());
    expect(screen.getByText("puts 1")).toBeInTheDocument();
  }, 20000);

  it("uses the themes it is given after another block loaded the default ones", async () => {
    const { container } = render(
      <CodeBlock
        code="const a = 1;"
        language="ts"
        themes={{ light: "min-light", dark: "min-dark" }}
      />,
    );
    await waitFor(() => expect(container.querySelector(".min-light")).not.toBeNull(), {
      timeout: 15000,
    });
  }, 20000);

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <CodeBlock code="x" />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Kopiera koden" })).toBeInTheDocument();
  });
});
