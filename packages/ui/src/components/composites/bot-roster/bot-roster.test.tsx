import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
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

  it("shows the job of a bot beside its name", () => {
    render(
      <BotRoster bots={[{ ...BOTS[0], handle: "scout", name: "Scout", jobTitle: "Research" }]} />,
    );
    expect(screen.getByRole("button", { name: /Scout/ })).toHaveTextContent(/^ScoutResearch/);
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

  it("moves a bot with an activity and says when it needs the person", () => {
    const bots = (["code", "approval", "done"] as const).map((activity) => ({
      handle: activity,
      name: activity,
      activity,
    }));
    render(
      <BotRoster
        bots={[...bots, { handle: "off", name: "off", activity: "code", enabled: false }]}
      />,
    );
    const stateOf = (name: RegExp) => {
      const row = screen.getByRole("button", { name });
      return [row.querySelector("svg")?.hasAttribute("data-still"), row.textContent];
    };
    expect(stateOf(/^code/)).toEqual([false, "code, Working"]);
    expect(stateOf(/^approval/)).toEqual([false, "approval, Waiting for you"]);
    expect(stateOf(/^done/)).toEqual([true, "done"]);
    expect(stateOf(/^off/)).toEqual([true, "offOff"]);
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

  it("keeps a bot that failed or finished still", () => {
    const { container } = render(
      <BotRoster
        bots={(["error", "happy", "writing"] as const).map((mood) => ({
          handle: mood,
          name: mood,
          mood,
        }))}
      />,
    );
    const still = [...container.querySelectorAll("[data-slot=bot-face]")].map((face) =>
      face.hasAttribute("data-still"),
    );
    expect(still).toEqual([true, true, false]);
  });

  it.each(["list", "grid", "compact"] as const)(
    "says in words what the face shows in the %s layout",
    (layout) => {
      render(
        <BotRoster
          layout={layout}
          bots={[
            { handle: "quill", name: "Quill", mood: "waiting" },
            { handle: "scout", name: "Scout", mood: "error" },
            { handle: "gauge", name: "Gauge", mood: "waiting", enabled: false },
          ]}
        />,
      );
      expect(screen.getByRole("button", { name: /Quill.*Waiting for you/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Scout.*Ran into a problem/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Gauge/ })).not.toHaveAccessibleName(/Waiting/);
    },
  );

  it.each(["list", "grid"] as const)("keeps a cut name and line within reach in a %s", (layout) => {
    render(<BotRoster layout={layout} bots={BOTS} />);
    expect(screen.getByTitle("Scout")).toBeInTheDocument();
    expect(screen.getByTitle("Reads the numbers")).toBeInTheDocument();
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotRoster bots={BOTS} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: /120 olästa/ })).toBeInTheDocument();
  });
});
