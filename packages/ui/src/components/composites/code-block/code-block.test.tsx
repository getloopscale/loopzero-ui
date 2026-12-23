import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { CodeBlock } from "./code-block.js";

function stubClipboard() {
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  return writeText;
}

describe("CodeBlock", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders code inside a <pre>", () => {
    const { container } = render(<CodeBlock code="hello world" />);
    const pre = container.querySelector("pre");
    expect(pre).not.toBeNull();
    expect(pre?.textContent).toContain("hello world");
  });

  it("adds '$ ' prefix per visible line when terminal=true", () => {
    const { container } = render(<CodeBlock code={"loopzero deploy\nloopzero status"} terminal />);
    const prefixSpans = container.querySelectorAll("span.select-none");
    expect(prefixSpans.length).toBeGreaterThanOrEqual(2);
    for (const span of prefixSpans) {
      expect(span.textContent).toBe("$ ");
    }
  });

  it("copy uses raw code (no terminal '$ ' prefix in clipboard value)", async () => {
    const writeText = stubClipboard();
    render(<CodeBlock code="loopzero deploy" terminal copyable />);
    fireEvent.click(screen.getByRole("button", { name: /copy code/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("loopzero deploy"));
  });

  it("preserves long line with horizontal scroll", () => {
    const { container } = render(<CodeBlock code={"x".repeat(200)} />);
    const pre = container.querySelector("pre");
    expect(pre?.className).toContain("overflow-x-auto");
  });

  it("renders caption above pre when provided", () => {
    const { container } = render(<CodeBlock code="A=1" caption=".env.local" />);
    expect(screen.getByText(".env.local")).toBeInTheDocument();
    const captionEl = screen.getByText(".env.local");
    const pre = container.querySelector("pre");
    expect(captionEl.compareDocumentPosition(pre as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("has no axe violations", async () => {
    stubClipboard();
    const { container } = render(
      <CodeBlock code="loopzero deploy" terminal copyable caption=".cmd" />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("CodeBlock: states and access", () => {
  it("scrolls from the keyboard, in a region named after the caption", () => {
    const { rerender } = render(<CodeBlock code="A=1" caption=".env.local" />);
    expect(screen.getByRole("region", { name: ".env.local" })).toHaveAttribute("tabindex", "0");
    rerender(<CodeBlock code="A=1" />);
    expect(screen.getByRole("region", { name: "Code" })).toBeInTheDocument();
  });

  it("says when there is no code", () => {
    render(<CodeBlock code="" copyable />);
    expect(screen.getByText("No content.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <CodeBlock code="A=1" copyable />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Kopiera koden" })).toBeInTheDocument();
  });
});
