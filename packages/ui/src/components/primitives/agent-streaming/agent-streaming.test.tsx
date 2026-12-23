import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { LiveRegionProvider } from "../../../lib/live-region-context.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { AgentStreaming } from "./agent-streaming.js";

describe("AgentStreaming", () => {
  it("renders the default thinking placeholder", () => {
    render(<AgentStreaming />);
    expect(screen.getByText("thinking…")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders the partial text when provided", () => {
    render(<AgentStreaming partial="On it. I'll inspect the…" />);
    expect(screen.getByText(/On it. I'll inspect/)).toBeInTheDocument();
    expect(screen.queryByText("thinking…")).toBeNull();
  });

  it("renders the model chip when provided", () => {
    render(<AgentStreaming model="Opus 4.7" />);
    expect(screen.getByText("Opus 4.7")).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<AgentStreaming />);
  });

  it("standalone has role=status and aria-live=polite", () => {
    render(<AgentStreaming />);
    const region = screen.getByRole("status");
    expect(region.getAttribute("aria-live")).toBe("polite");
  });

  it("nested in LiveRegionProvider omits its own role + aria-live (T4.1, MF-4)", () => {
    const { container } = render(
      <LiveRegionProvider value={true}>
        <AgentStreaming partial="hi" />
      </LiveRegionProvider>,
    );
    // The outer wrapper inside the component should NOT carry role=status
    // or aria-live, because the parent live region (provided by ancestor)
    // is the single announcement source.
    const wrapper = container.querySelector("[data-slot='agent-streaming']") as HTMLElement;
    expect(wrapper).toHaveTextContent("Agent is responding");
    expect(wrapper.getAttribute("role")).toBeNull();
    expect(wrapper.getAttribute("aria-live")).toBeNull();
  });

  it("does not ask for the whole text to be read again on every token", () => {
    render(<AgentStreaming partial="On it" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-atomic", "false");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <AgentStreaming />
      </I18nProvider>,
    );
    expect(screen.getByText("Agenten svarar")).toBeInTheDocument();
  });
});
