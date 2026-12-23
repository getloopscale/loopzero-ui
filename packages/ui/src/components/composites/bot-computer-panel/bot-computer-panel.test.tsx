import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotComputerPanel, type BotComputerState } from "./bot-computer-panel.js";

const handlers = () => ({
  onWatch: vi.fn(),
  onTakeOver: vi.fn(),
  onGiveBack: vi.fn(),
  onStop: vi.fn(),
});

describe("BotComputerPanel", () => {
  it.each<[BotComputerState, string[]]>([
    ["off", ["Watch"]],
    ["starting", []],
    ["watching", ["Take control", "Stop watching"]],
    ["person", ["Give it back", "Stop watching"]],
    ["busy", []],
    ["unavailable", []],
  ])("offers only what applies while %s", (state, expected) => {
    render(<BotComputerPanel botName="Scout" state={state} {...handlers()} />);
    expect(screen.queryAllByRole("button").map((button) => button.textContent)).toEqual(expected);
  });

  it("passes the control to the person", async () => {
    const actions = handlers();
    render(<BotComputerPanel botName="Scout" state="watching" {...actions} />);
    await userEvent.click(screen.getByRole("button", { name: "Take control" }));
    expect(actions.onTakeOver).toHaveBeenCalledOnce();
  });

  it("shows the screen only while someone may see it", () => {
    const live = <p>Live screen</p>;
    const { rerender } = render(
      <BotComputerPanel botName="Scout" state="off">
        {live}
      </BotComputerPanel>,
    );
    expect(screen.queryByText("Live screen")).toBeNull();
    rerender(
      <BotComputerPanel botName="Scout" state="watching">
        {live}
      </BotComputerPanel>,
    );
    expect(screen.getByText("Live screen")).toBeInTheDocument();
  });

  it("names the bot that holds the computer", () => {
    render(<BotComputerPanel botName="Scout" state="busy" holder="Relay" />);
    expect(screen.getByRole("status")).toHaveTextContent("Relay is using the computer");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <BotComputerPanel botName="Scout" state="watching" {...handlers()} />,
    );
  });

  it("shows a small screen nobody can reach, with one button that opens it", async () => {
    const onOpen = vi.fn();
    render(
      <BotComputerPanel size="thumbnail" botName="Scout" state="watching" onOpen={onOpen}>
        <input aria-label="Inside the screen" />
      </BotComputerPanel>,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(document.querySelector("input")?.closest("[inert]")).not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open Scout's screen" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
