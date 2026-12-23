import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import type { Rule } from "../../../types/rule.js";
import { RuleCard } from "./rule-card.js";

const rule: Rule = {
  id: "r1",
  title: "Always write tests before fixes",
  body: "When fixing a bug, first write a failing regression test, then the fix.",
  scope: "global",
  state: "enabled",
  tags: ["testing"],
  updatedAt: "2d ago",
};

describe("RuleCard", () => {
  it("renders title, body preview, scope and tags", () => {
    render(<RuleCard rule={rule} />);
    expect(screen.getByText(rule.title)).toBeInTheDocument();
    expect(screen.getByText(/failing regression test/)).toBeInTheDocument();
    expect(screen.getByText("Global")).toBeInTheDocument();
    expect(screen.getByText("testing")).toBeInTheDocument();
  });

  it("calls onSelect when the card body is clicked", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RuleCard rule={rule} onSelect={onSelect} />);
    await user.click(screen.getByText(rule.title));
    expect(onSelect).toHaveBeenCalledWith("r1");
  });

  it("calls onEdit when the pencil button is clicked and stops propagation", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onEdit = vi.fn();
    render(<RuleCard rule={rule} onSelect={onSelect} onEdit={onEdit} />);
    await user.click(screen.getByRole("button", { name: "Edit rule" }));
    expect(onEdit).toHaveBeenCalledWith("r1");
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("toggles state via onToggle", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<RuleCard rule={rule} onToggle={onToggle} />);
    const toggle = screen.getByRole("button", { name: "Enabled", pressed: true });
    expect(toggle).toHaveAccessibleDescription(rule.title);
    await user.click(toggle);
    expect(onToggle).toHaveBeenCalledWith("r1", "disabled");
  });

  it("renders the delete button only when onDelete is provided", () => {
    const { rerender } = render(<RuleCard rule={rule} />);
    expect(screen.queryByRole("button", { name: "Delete rule" })).toBeNull();
    rerender(<RuleCard rule={rule} onDelete={() => undefined} />);
    expect(screen.getByRole("button", { name: "Delete rule" })).toBeInTheDocument();
  });
});

describe("RuleCard access and state", () => {
  it("opens the rule from the keyboard", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RuleCard rule={rule} onSelect={onSelect} />);
    await user.tab();
    expect(screen.getByRole("button", { name: rule.title })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("r1");
  });

  it("has no edit button when nothing handles it", () => {
    render(<RuleCard rule={rule} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says that a rule is disabled when it cannot be toggled", () => {
    render(<RuleCard rule={{ ...rule, state: "disabled" }} />);
    expect(screen.getByText("Disabled")).toBeInTheDocument();
  });

  it("shows why a rule could not be deleted", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn().mockRejectedValue(new Error("the file is locked"));
    render(<RuleCard rule={rule} onDelete={onDelete} />);
    await user.click(screen.getByRole("button", { name: "Delete rule" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("the file is locked");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <RuleCard rule={rule} onToggle={vi.fn()} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Aktiverad" })).toBeInTheDocument();
  });
});
