import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { TextPrompt } from "./text-prompt.js";

describe("TextPrompt", () => {
  it("renders the question, badge, and a single-line field by default", () => {
    render(<TextPrompt question="What should we name the service?" badge="Naming" />);
    expect(screen.getByText("What should we name the service?")).toBeInTheDocument();
    expect(screen.getByText("Naming")).toBeInTheDocument();
    const field = screen.getByRole("textbox", { name: /What should we name the service\?/ });
    expect(field.tagName).toBe("INPUT");
  });

  it("calls onValueChange as the user types", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TextPrompt question="q" onValueChange={onValueChange} />);
    await user.type(screen.getByRole("textbox", { name: /q/ }), "api");
    expect(onValueChange).toHaveBeenLastCalledWith("api");
  });

  it("renders a textarea when multiline is set", () => {
    render(<TextPrompt question="Describe the change" multiline />);
    expect(screen.getByRole("textbox", { name: /Describe the change/ }).tagName).toBe("TEXTAREA");
  });

  it("fires onConfirm with the typed text and onCancel", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<TextPrompt question="q" onConfirm={onConfirm} onCancel={onCancel} />);
    await user.type(screen.getByRole("textbox", { name: /q/ }), "payments");
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(onConfirm).toHaveBeenCalledWith({ text: "payments" });
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("disables Confirm while required and empty, enables after typing", async () => {
    const user = userEvent.setup();
    render(<TextPrompt question="q" required onConfirm={() => undefined} />);
    const confirm = screen.getByRole("button", { name: /confirm/i });
    expect(confirm).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: /q/ }), "x");
    expect(confirm).toBeEnabled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <TextPrompt
        question="What should we name the service?"
        badge="Naming"
        description="Lowercase, no spaces."
        onConfirm={() => undefined}
        onCancel={() => undefined}
      />,
    );
  });
});

describe("TextPrompt in use", () => {
  it("keeps the text when sending it fails", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(<TextPrompt question="q" onConfirm={onConfirm} />);
    await user.type(screen.getByRole("textbox"), "payments");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your answer was not sent: offline");
    expect(screen.getByRole("textbox")).toHaveValue("payments");
  });

  it("takes no typing and no second answer while the first is on its way", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn(() => new Promise<void>(() => undefined));
    render(<TextPrompt question="q" defaultValue="payments" onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await user.type(screen.getByRole("textbox"), "-api");
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("textbox")).toHaveValue("payments");
  });

  it("tells a screen reader that the text is required and what it is for", () => {
    render(<TextPrompt question="Name" required description="Lowercase, no spaces." />);
    const field = screen.getByRole("textbox", { name: "Name" });
    expect(field).toBeRequired();
    expect(field).toHaveAccessibleDescription("Lowercase, no spaces.");
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <TextPrompt question="q" onConfirm={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Bekräfta" })).toBeInTheDocument();
  });
});

describe("TextPrompt with the keyboard", () => {
  const press = (init: object = {}) =>
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", ...init });

  it("confirms with Enter on a single line", () => {
    const onConfirm = vi.fn();
    render(<TextPrompt question="Name?" defaultValue="Kai" onConfirm={onConfirm} />);
    press({ isComposing: true });
    expect(onConfirm).not.toHaveBeenCalled();
    press();
    expect(onConfirm).toHaveBeenCalledWith({ text: "Kai" });
  });

  it("does not confirm an empty required answer, and keeps Enter as a new line in a long one", () => {
    const onConfirm = vi.fn();
    const { rerender } = render(<TextPrompt question="Name?" required onConfirm={onConfirm} />);
    press();
    rerender(<TextPrompt question="Name?" multiline value="Kai" onConfirm={onConfirm} />);
    press();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
