import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotRoster } from "./bot-roster.js";

const BOTS = [
  { handle: "scout", name: "Scout", role: "Watches the market", lastMessage: "Hi", unread: 120 },
  { handle: "gauge", name: "Gauge", role: "Reads the numbers", enabled: false },
];

describe("BotRoster", () => {
  it("selects a bot by its handle and marks the open one", async () => {
    const onSelect = vi.fn();
    render(<BotRoster bots={BOTS} activeHandle="scout" onSelect={onSelect} />);
    expect(screen.getByRole("button", { name: /Scout/ })).toHaveAttribute("aria-current", "true");
    await userEvent.click(screen.getByRole("button", { name: /Gauge/ }));
    expect(onSelect).toHaveBeenCalledWith("gauge");
  });

  it("says the exact unread count and the last message", () => {
    render(<BotRoster bots={BOTS} />);
    const scout = screen.getByRole("button", { name: /Scout/ });
    expect(scout).toHaveAccessibleName(/120 unread/);
    expect(scout).toHaveTextContent("Hi");
    expect(scout).not.toHaveTextContent("Watches the market");
  });

  it("shows a bot that is off asleep", () => {
    render(<BotRoster bots={BOTS} />);
    const gauge = screen.getByRole("button", { name: /Gauge/ });
    expect(gauge).toHaveTextContent("Off");
    expect(gauge.querySelector("svg")).toHaveAttribute("data-mood", "asleep");
  });

  it("offers a retry when the list did not load", async () => {
    const onRetry = vi.fn();
    render(<BotRoster bots={BOTS} error="Timed out" onRetry={onRetry} />);
    expect(screen.getByText("Timed out")).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("tells loading apart from empty", () => {
    const { rerender } = render(<BotRoster bots={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading bots");
    expect(screen.queryByText("No bots yet")).toBeNull();
    rerender(<BotRoster bots={[]} emptyAction={<button type="button">New bot</button>} />);
    expect(screen.getByText("No bots yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New bot" })).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotRoster bots={BOTS} activeHandle="scout" />);
  });

  it("moves only the bots that are doing something", () => {
    const bots = (["idle", "thinking", "waiting"] as const).map((mood) => ({
      handle: mood,
      name: mood,
      mood,
    }));
    const { container } = render(
      <BotRoster
        bots={[...bots, { handle: "off", name: "off", mood: "thinking", enabled: false }]}
      />,
    );
    const moving = [...container.querySelectorAll("[data-slot=bot-face]")].map(
      (face) => !face.hasAttribute("data-still"),
    );
    expect(moving).toEqual([false, true, true, false]);
  });

  it.each(["grid", "compact"] as const)(
    "names, selects and counts in the %s layout",
    async (layout) => {
      const onSelect = vi.fn();
      render(
        <BotRoster
          layout={layout}
          bots={[
            { handle: "scout", name: "Scout", unread: 2 },
            { handle: "gauge", name: "Gauge", enabled: false },
          ]}
          activeHandle="scout"
          onSelect={onSelect}
        />,
      );
      expect(screen.getByRole("button", { name: /Scout.*2 unread/ })).toHaveAttribute(
        "aria-current",
        "true",
      );
      await userEvent.click(screen.getByRole("button", { name: /Gauge.*Off/ }));
      expect(onSelect).toHaveBeenCalledWith("gauge");
    },
  );

  it.each(["grid", "compact"] as const)(
    "has no a11y violations in the %s layout",
    async (layout) => {
      await expectNoA11yViolations(<BotRoster layout={layout} bots={BOTS} activeHandle="scout" />);
    },
  );
});
