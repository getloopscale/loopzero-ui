import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { useBotAction } from "./use-bot-action.js";

function setup() {
  let settle = { done: () => {}, fail: (_: Error) => {} };
  function Actions() {
    const { pending, error, run } = useBotAction();
    const wait = () =>
      new Promise<void>((done, fail) => {
        settle = { done, fail };
      });
    return (
      <>
        <button type="button" disabled={pending} onClick={() => run(wait)}>
          Go
        </button>
        <button type="button">Other</button>
        {error}
      </>
    );
  }
  render(<Actions />);
  return {
    // A browser takes the focus from a button that is disabled; jsdom leaves it there.
    press: async () => {
      await userEvent.click(screen.getByRole("button", { name: "Go" }));
      // It also ignores `blur` on a disabled button, so the focus leaves through another one.
      act(() => {
        const other = screen.getByRole("button", { name: "Other" });
        other.focus();
        other.blur();
      });
    },
    fail: () => act(async () => settle.fail(new Error("Offline"))),
  };
}

describe("useBotAction", () => {
  it("gives the focus back to the button once the action settles", async () => {
    const { press, fail } = setup();
    await press();
    expect(document.body).toHaveFocus();
    await fail();
    expect(screen.getByText("Offline")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go" })).toHaveFocus();
  });

  it("leaves the focus where the person moved it meanwhile", async () => {
    const { press, fail } = setup();
    await press();
    act(() => screen.getByRole("button", { name: "Other" }).focus());
    await fail();
    expect(screen.getByRole("button", { name: "Other" })).toHaveFocus();
  });
});
