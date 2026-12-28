import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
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

  it("shows the buttons of the product after its own", () => {
    render(
      <BotComputerPanel
        botName="Scout"
        state="watching"
        {...handlers()}
        actions={<button type="button">Expand</button>}
      />,
    );
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Take control",
      "Stop watching",
      "Expand",
    ]);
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

  it("waits for the action, keeps the focus and says why it failed", async () => {
    let fail = (_: Error) => {};
    render(
      <BotComputerPanel
        botName="Scout"
        state="watching"
        {...handlers()}
        onTakeOver={() =>
          new Promise((_, reject) => {
            fail = reject;
          })
        }
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Take control" }));
    expect(screen.getByRole("button", { name: "Take control" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Stop watching" })).toBeDisabled();
    fail(new Error("The computer is asleep"));
    expect(await screen.findByRole("alert")).toHaveTextContent("The computer is asleep");
    expect(screen.getByRole("button", { name: "Take control" })).toBeEnabled();
  });

  it("keeps the focus on the button when the control changes hands", async () => {
    function Panel() {
      const [state, setState] = useState<BotComputerState>("watching");
      return (
        <BotComputerPanel
          botName="Scout"
          state={state}
          onTakeOver={() => setState("person")}
          onGiveBack={() => setState("watching")}
        />
      );
    }
    render(<Panel />);
    await userEvent.click(screen.getByRole("button", { name: "Take control" }));
    expect(await screen.findByRole("button", { name: "Give it back" })).toHaveFocus();
  });

  it("speaks the language of the provider", () => {
    render(
      <I18nProvider locale="sv">
        <BotComputerPanel botName="Atlas" state="busy" />
      </I18nProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("En annan bot använder datorn");
  });
});
