import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { BrowserControls } from "./browser-controls.js";

describe("BrowserControls", () => {
  it("renders the URL in the address input", () => {
    render(<BrowserControls url="https://example.com" />);
    expect(screen.getByLabelText("Address")).toHaveValue("https://example.com");
  });

  it("calls onBack, onForward, and onReload when controls are pressed", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const onForward = vi.fn();
    const onReload = vi.fn();
    render(
      <BrowserControls url="https://x" onBack={onBack} onForward={onForward} onReload={onReload} />,
    );
    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("button", { name: "Forward" }));
    await user.click(screen.getByRole("button", { name: "Reload" }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onForward).toHaveBeenCalledTimes(1);
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it("marks URL input read-only when no onUrlChange provided", () => {
    render(<BrowserControls url="https://x" />);
    expect(screen.getByLabelText("Address")).toHaveAttribute("readonly");
  });

  it("fires onUrlChange when input value changes", async () => {
    const user = userEvent.setup();
    const onUrlChange = vi.fn();
    render(<BrowserControls url="" onUrlChange={onUrlChange} />);
    const input = screen.getByLabelText("Address");
    await user.type(input, "a");
    expect(onUrlChange).toHaveBeenCalled();
  });
});

describe("BrowserControls: failure and words", () => {
  it("says why a reload failed and keeps the address", async () => {
    const user = userEvent.setup();
    render(
      <BrowserControls
        url="https://x"
        onReload={() => Promise.reject(new Error("server is down"))}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Reload" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not reload: server is down");
    expect(screen.getByLabelText("Address")).toHaveValue("https://x");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <BrowserControls url="https://x" />
      </I18nProvider>,
    );
    expect(screen.getByLabelText("Adress")).toBeInTheDocument();
  });
});
