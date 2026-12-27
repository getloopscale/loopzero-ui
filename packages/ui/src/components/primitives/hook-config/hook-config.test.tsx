import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { HookConfig, type HookEntry } from "./hook-config.js";

const hooks: HookEntry[] = [
  { id: "h1", event: "PreToolUse", matcher: "Bash", command: "echo before", enabled: true },
  { id: "h2", event: "Stop", matcher: "*", command: "say done", enabled: false },
];

describe("HookConfig", () => {
  it("renders the existing hooks", () => {
    render(<HookConfig hooks={hooks} />);
    expect(screen.getByText("echo before")).toBeInTheDocument();
    expect(screen.getByText("say done")).toBeInTheDocument();
  });

  it("says once that there are no hooks", () => {
    render(<HookConfig hooks={[]} />);
    expect(screen.getByText(/^No hooks yet/)).toBeInTheDocument();
    expect(screen.queryByText("0 hooks")).not.toBeInTheDocument();
  });

  it("does not fire onAdd with an empty command", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<HookConfig hooks={hooks} onAdd={onAdd} />);
    const addBtn = screen.getByRole("button", { name: /^Add$/i });
    await user.click(addBtn);
    expect(onAdd).not.toHaveBeenCalled();
  });
});

describe("HookConfig actions", () => {
  it("keeps the command and says why it was not added", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockRejectedValue(new Error("settings.json is read-only"));
    render(<HookConfig hooks={hooks} onAdd={onAdd} />);
    await user.type(screen.getByRole("textbox", { name: "Command" }), "echo hi");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("settings.json is read-only");
    expect(screen.getByRole("textbox", { name: "Command" })).toHaveValue("echo hi");
  });

  it("goes back to an empty command field after adding", async () => {
    const user = userEvent.setup();
    render(<HookConfig hooks={hooks} onAdd={vi.fn()} />);
    const add = screen.getByRole("button", { name: "Add" });
    expect(add).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Command" }), "echo hi");
    await user.click(add);
    expect(screen.getByRole("textbox", { name: "Command" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Command" })).toHaveFocus();
  });

  it("tells the toggles apart and shows why one failed", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn().mockRejectedValue(new Error("not allowed"));
    render(<HookConfig hooks={hooks} onToggle={onToggle} />);
    const toggle = screen.getByRole("button", { name: "On" });
    expect(toggle).toHaveAccessibleDescription("PreToolUse Bash");
    await user.click(toggle);
    expect(await screen.findByRole("alert")).toHaveTextContent("not allowed");
  });

  it("says that a hook is off when it cannot be toggled", () => {
    render(<HookConfig hooks={hooks} />);
    expect(screen.getByText("Off")).toBeInTheDocument();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <HookConfig hooks={hooks} onAdd={vi.fn()} />
      </I18nProvider>,
    );
    expect(screen.getByText("2 hookar")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Kommando" })).toBeInTheDocument();
  });
});
