import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotWorkReceipt } from "./bot-work-receipt.js";

const ITEMS = ["One", "Two", "Three", "Four", "Five"].map((label) => ({ id: label, label }));
const props = { botName: "Inbox", summary: "Archived 5 newsletters" };

describe("BotWorkReceipt", () => {
  it("shows the first items and the rest when asked", async () => {
    render(<BotWorkReceipt {...props} items={ITEMS} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    const toggle = screen.getByRole("button", { name: "Show all 5" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    await userEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("links an item and leaves a script link as text", () => {
    render(
      <BotWorkReceipt
        {...props}
        items={[
          { id: "a", label: "Good", href: "https://example.com" },
          { id: "b", label: "Bad", href: "java\tscript:alert(1)" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Good" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
    expect(screen.queryByRole("link", { name: "Bad" })).toBeNull();
    expect(screen.getByText("Bad")).toBeInTheDocument();
  });

  it("takes the work back and then says it was undone", async () => {
    const onUndo = vi.fn();
    const { rerender } = render(<BotWorkReceipt {...props} onUndo={onUndo} />);
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledOnce();
    rerender(<BotWorkReceipt {...props} onUndo={onUndo} undone />);
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Undone");
  });

  it("says why it was not undone and lets the person try again", async () => {
    render(
      <BotWorkReceipt {...props} onUndo={() => Promise.reject(new Error("It has replies"))} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("It has replies");
    expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <BotWorkReceipt {...props} items={ITEMS} time="09:14" onUndo={() => undefined} />,
    );
  });
});
