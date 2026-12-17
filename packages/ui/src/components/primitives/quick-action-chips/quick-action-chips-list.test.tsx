import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MessageSquare } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { type QuickAction, QuickActionChips } from "./quick-action-chips.js";

const actions: QuickAction[] = [
  { id: "plan", label: "Plan my week", icon: MessageSquare },
  { id: "write", label: "Write a message", icon: MessageSquare },
];

describe("QuickActionChips variant='list'", () => {
  it("renders the actions as rows of a list", () => {
    render(<QuickActionChips variant="list" actions={actions} />);
    const list = screen.getByRole("list");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(
      within(items[0] as HTMLElement).getByRole("button", { name: "Plan my week" }),
    ).toBeInTheDocument();
  });

  it("fires onSelect with the action id", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<QuickActionChips variant="list" actions={actions} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "Write a message" }));
    expect(onSelect).toHaveBeenCalledWith("write");
  });

  it("draws rows, not pills", () => {
    render(<QuickActionChips variant="list" actions={actions} />);
    const row = screen.getByRole("button", { name: "Plan my week" });
    expect(row).toHaveClass("w-full", "rounded-xl");
    expect(row).not.toHaveClass("rounded-full");
  });

  it("keeps the chips as the default", () => {
    const { container } = render(<QuickActionChips actions={actions} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="quick-action-chips"]')).toHaveAttribute(
      "data-variant",
      "chips",
    );
    expect(screen.getByRole("button", { name: "Plan my week" })).toHaveClass("rounded-full");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<QuickActionChips variant="list" actions={actions} />);
  });
});
