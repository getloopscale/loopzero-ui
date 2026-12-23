import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { AutoCompactNotice } from "./auto-compact-notice.js";

describe("AutoCompactNotice", () => {
  it("renders the default title and a countdown chip", () => {
    render(<AutoCompactNotice turnsRemaining={3} />);
    expect(screen.getByText(/Auto-compaction soon/)).toBeInTheDocument();
    expect(screen.getByText(/3 turns left/)).toBeInTheDocument();
  });

  it("singularizes 'turn' when 1 turn remains", () => {
    render(<AutoCompactNotice turnsRemaining={1} />);
    expect(screen.getByText(/1 turn left/)).toBeInTheDocument();
  });

  it("formats tokensToCompact with k suffix", () => {
    render(<AutoCompactNotice tokensToCompact={12500} />);
    expect(screen.getByText(/12\.5k tokens/)).toBeInTheDocument();
  });

  it("calls onCompactNow when action button clicked", async () => {
    const user = userEvent.setup();
    const onCompactNow = vi.fn();
    render(<AutoCompactNotice onCompactNow={onCompactNow} />);
    await user.click(screen.getByRole("button", { name: /Compact now/ }));
    expect(onCompactNow).toHaveBeenCalledTimes(1);
  });

  it("calls onDismiss when dismiss button clicked", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<AutoCompactNotice onDismiss={onDismiss} />);
    await user.click(screen.getByRole("button", { name: /Dismiss/ }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("shows why compacting failed and lets the person try again", async () => {
    const user = userEvent.setup();
    const onCompactNow = vi.fn(() => Promise.reject(new Error("the model is busy")));
    render(<AutoCompactNotice onCompactNow={onCompactNow} />);
    await user.click(screen.getByRole("button", { name: "Compact now" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("the model is busy");
    await user.click(screen.getByRole("button", { name: "Compact now" }));
    expect(onCompactNow).toHaveBeenCalledTimes(2);
  });

  it("compacts once while the first run is pending", async () => {
    const user = userEvent.setup();
    const onCompactNow = vi.fn(() => new Promise<void>(() => {}));
    render(<AutoCompactNotice onCompactNow={onCompactNow} />);
    await user.click(screen.getByRole("button", { name: "Compact now" }));
    await user.click(screen.getByRole("button", { name: "Compacting" }));
    expect(onCompactNow).toHaveBeenCalledTimes(1);
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <AutoCompactNotice turnsRemaining={3} tokensToCompact={12_500} />
      </I18nProvider>,
    );
    expect(screen.getByText("3 omgångar kvar")).toBeInTheDocument();
    expect(screen.getByText(/12,5k token ersätts/)).toBeInTheDocument();
  });
});
