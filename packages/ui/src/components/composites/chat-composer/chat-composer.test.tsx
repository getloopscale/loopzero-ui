import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { ChatComposer } from "./chat-composer.js";

function Harness({ onSubmit }: { onSubmit?: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <ChatComposer value={value} onValueChange={setValue} {...(onSubmit ? { onSubmit } : {})} />
  );
}

describe("ChatComposer", () => {
  it("renders Send disabled when empty", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
  });

  it("fires onSubmit when Send is clicked", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await user.type(screen.getByPlaceholderText("How can I help you today?"), "build it");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(onSubmit).toHaveBeenCalledWith("build it");
  });

  it("submits on Enter (without shift)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const textarea = screen.getByPlaceholderText("How can I help you today?");
    await user.type(textarea, "hello{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("hello");
  });

  it("does NOT submit on shift+Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const textarea = screen.getByPlaceholderText("How can I help you today?");
    await user.type(textarea, "line1{Shift>}{Enter}{/Shift}line2");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(textarea).toHaveValue("line1\nline2");
  });

  it("replaces Send with Stop when running=true", () => {
    render(
      <ChatComposer value="x" onValueChange={() => undefined} running onStop={() => undefined} />,
    );
    expect(screen.getByRole("button", { name: "Stop generation" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send message" })).not.toBeInTheDocument();
  });

  it("uses code mode placeholder when mode='code'", () => {
    render(<ChatComposer mode="code" value="" onValueChange={() => undefined} />);
    expect(screen.getByPlaceholderText("Type / for commands")).toBeInTheDocument();
  });

  it("does NOT render mic button by default (no fake affordance)", () => {
    render(<ChatComposer value="" onValueChange={() => undefined} />);
    expect(screen.queryByRole("button", { name: "Voice input" })).not.toBeInTheDocument();
  });

  it("does NOT render attach button by default", () => {
    render(<ChatComposer value="" onValueChange={() => undefined} />);
    expect(screen.queryByRole("button", { name: "Attach file" })).not.toBeInTheDocument();
  });

  it("renders mic button when onVoiceInput is provided", async () => {
    const user = userEvent.setup();
    const onVoiceInput = vi.fn();
    render(<ChatComposer value="" onValueChange={() => undefined} onVoiceInput={onVoiceInput} />);
    const mic = screen.getByRole("button", { name: "Voice input" });
    await user.click(mic);
    expect(onVoiceInput).toHaveBeenCalledTimes(1);
  });

  it("renders attach button when onAttach is provided", async () => {
    const user = userEvent.setup();
    const onAttach = vi.fn();
    render(<ChatComposer value="" onValueChange={() => undefined} onAttach={onAttach} />);
    const attach = screen.getByRole("button", { name: "Attach file" });
    await user.click(attach);
    expect(onAttach).toHaveBeenCalledTimes(1);
  });

  it("has no axe accessibility violations", async () => {
    const { container } = render(<ChatComposer value="" onValueChange={() => undefined} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  // 1.2.0: submit affordance overrides (host apps with their own send verb/icon).
  it("overrides the submit button's accessible name with submitLabel", () => {
    render(
      <ChatComposer value="go" onValueChange={() => undefined} submitLabel="Start build session" />,
    );
    expect(screen.getByRole("button", { name: "Start build session" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send message" })).not.toBeInTheDocument();
  });

  it("renders a custom submit icon when submitIcon is provided", () => {
    const CustomIcon = (props: { className?: string }) => (
      <svg {...props} data-testid="custom-submit-icon" aria-hidden="true" />
    );
    render(<ChatComposer value="go" onValueChange={() => undefined} submitIcon={CustomIcon} />);
    expect(screen.getByTestId("custom-submit-icon")).toBeInTheDocument();
  });
});

describe("ChatComposer input", () => {
  it("does not send while a word is being composed with an input method", () => {
    const onSubmit = vi.fn();
    render(<ChatComposer value="にほん" onValueChange={() => {}} onSubmit={onSubmit} />);
    const field = screen.getByRole("textbox");
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("still sends on Enter when the app listens to keys, unless the app handled the key", () => {
    const onSubmit = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <ChatComposer
        value="go"
        onValueChange={() => {}}
        onSubmit={onSubmit}
        textareaProps={{ onKeyDown }}
      />,
    );
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    onKeyDown.mockImplementation((event) => event.preventDefault());
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("says why a message was not sent and keeps the text", () => {
    render(<ChatComposer value="deploy it" onValueChange={() => {}} error="You are offline." />);
    expect(screen.getByRole("alert")).toHaveTextContent("You are offline.");
    const field = screen.getByRole("textbox");
    expect(field).toHaveValue("deploy it");
    expect(field).toHaveAccessibleDescription("You are offline.");
  });

  it("turns everything off when disabled", () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <ChatComposer
        value="go"
        onValueChange={() => {}}
        onSubmit={onSubmit}
        onAttach={() => {}}
        onVoiceInput={() => {}}
        disabled
      />,
    );
    expect(screen.getByRole("textbox")).toBeDisabled();
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("hands over pasted and dropped files, and leaves pasted text alone", () => {
    const onFiles = vi.fn();
    render(<ChatComposer value="" onValueChange={() => {}} onFiles={onFiles} />);
    const field = screen.getByRole("textbox");
    const image = new File(["x"], "screen.png", { type: "image/png" });
    fireEvent.paste(field, { clipboardData: { files: [] } });
    expect(onFiles).not.toHaveBeenCalled();
    fireEvent.paste(field, { clipboardData: { files: [image] } });
    fireEvent.drop(field, { dataTransfer: { files: [image], types: ["Files"] } });
    expect(onFiles.mock.calls).toEqual([[[image]], [[image]]]);
  });

  it("speaks the locale of the app", () => {
    render(
      <I18nProvider locale="sv">
        <ChatComposer value="" onValueChange={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Skicka meddelande" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Chattmeddelande" })).toBeInTheDocument();
  });
});
