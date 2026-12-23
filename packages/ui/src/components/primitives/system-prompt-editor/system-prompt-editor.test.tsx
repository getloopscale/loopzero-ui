import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { SystemPromptEditor } from "./system-prompt-editor.js";

describe("SystemPromptEditor", () => {
  it("renders the title and 'Vendor default' badge when no override", () => {
    render(
      <SystemPromptEditor
        defaultPrompt="You are LoopZero."
        override=""
        onOverrideChange={() => undefined}
      />,
    );
    expect(screen.getByText("System prompt")).toBeInTheDocument();
    expect(screen.getByText(/Vendor default/i)).toBeInTheDocument();
  });

  it("flips to 'Override active' when override is set", () => {
    render(
      <SystemPromptEditor
        defaultPrompt="You are LoopZero."
        override="Custom"
        onOverrideChange={() => undefined}
      />,
    );
    expect(screen.getByText(/Override active/i)).toBeInTheDocument();
  });

  it("calls onOverrideChange when the textarea is edited", async () => {
    const user = userEvent.setup();
    const onOverrideChange = vi.fn();
    render(
      <SystemPromptEditor
        defaultPrompt="You are LoopZero."
        override="Custom"
        onOverrideChange={onOverrideChange}
      />,
    );
    await user.type(screen.getByRole("textbox"), " extra");
    expect(onOverrideChange).toHaveBeenCalled();
  });

  it("formats the token estimate with locale separators", () => {
    render(
      <SystemPromptEditor
        defaultPrompt="x"
        override=""
        onOverrideChange={() => undefined}
        tokenEstimate={1234}
      />,
    );
    expect(screen.getByText(/1,234\s*tokens/)).toBeInTheDocument();
  });
});

describe("SystemPromptEditor access", () => {
  const editor = (override: string, onOverrideChange = vi.fn()) => (
    <SystemPromptEditor
      defaultPrompt="You are LoopZero."
      override={override}
      onOverrideChange={onOverrideChange}
    />
  );

  it("keeps the name of the text field while an override is set", () => {
    render(editor("Custom"));
    expect(screen.getByRole("textbox", { name: "System prompt" })).toBeInTheDocument();
  });

  it("opens the default prompt as a region the keyboard can scroll", async () => {
    const user = userEvent.setup();
    render(editor(""));
    const show = screen.getByRole("button", { name: "Show default" });
    expect(show).toHaveAttribute("aria-expanded", "false");
    await user.click(show);
    expect(screen.getByRole("button", { name: "Hide default" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.tab();
    expect(screen.getByRole("region", { name: "Vendor default" })).toHaveFocus();
  });

  it("moves the focus to the text field after a reset, whose button goes away", async () => {
    const user = userEvent.setup();
    const { rerender } = render(editor("Custom"));
    await user.click(screen.getByRole("button", { name: "Reset" }));
    rerender(editor(""));
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("speaks Swedish", () => {
    render(<I18nProvider locale="sv">{editor("")}</I18nProvider>);
    expect(screen.getByRole("textbox", { name: "Systemprompt" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Visa standard" })).toBeInTheDocument();
  });
});
