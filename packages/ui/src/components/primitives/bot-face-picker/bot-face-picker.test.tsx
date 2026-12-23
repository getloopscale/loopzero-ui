import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotFacePicker } from "./bot-face-picker.js";

const LOOK = { shape: "round", color: "blue" } as const;

describe("BotFacePicker", () => {
  it("changes the shape or the color and keeps the other", async () => {
    const onChange = vi.fn();
    render(<BotFacePicker value={LOOK} onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "Round" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Blue" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Drop" }));
    expect(onChange).toHaveBeenLastCalledWith({ shape: "drop", color: "blue" });
    await userEvent.click(screen.getByRole("radio", { name: "Violet" }));
    expect(onChange).toHaveBeenLastCalledWith({ shape: "round", color: "violet" });
  });

  it("does not share a selection with another picker on the page", () => {
    render(
      <>
        <BotFacePicker value={LOOK} onChange={() => undefined} />
        <BotFacePicker value={{ ...LOOK, shape: "dome" }} onChange={() => undefined} />
      </>,
    );
    expect(screen.getAllByRole("radio", { checked: true })).toHaveLength(4);
  });

  it("ignores clicks while disabled", async () => {
    const onChange = vi.fn();
    render(<BotFacePicker value={LOOK} onChange={onChange} disabled />);
    await userEvent.click(screen.getByRole("radio", { name: "Drop" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotFacePicker value={LOOK} onChange={() => undefined} />);
  });
});
