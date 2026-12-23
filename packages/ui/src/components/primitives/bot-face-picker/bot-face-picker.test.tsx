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

  it("sets the eyes, what the bot holds and the finish", async () => {
    const onChange = vi.fn();
    render(<BotFacePicker value={{ ...LOOK, item: "mail" }} onChange={onChange} />);
    await userEvent.click(screen.getByText("More options"));
    expect(screen.getByRole("radio", { name: "Oval" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Mail" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Flat" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Visor" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, item: "mail", eyes: "visor" });
    await userEvent.click(screen.getByRole("radio", { name: "Sticker" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, item: "mail", finish: "sticker" });
    await userEvent.click(screen.getByRole("radio", { name: "Nothing" }));
    expect(onChange).toHaveBeenLastCalledWith(LOOK);
  });

  it("keeps the default name of an option the app did not translate", () => {
    render(
      <BotFacePicker
        value={LOOK}
        onChange={() => undefined}
        labels={{ shapes: { round: "Redondo" } }}
      />,
    );
    expect(screen.getByRole("radio", { name: "Redondo" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Heart" })).toBeInTheDocument();
  });

  it("does not share a selection with another picker on the page", () => {
    render(
      <>
        <BotFacePicker value={LOOK} onChange={() => undefined} />
        <BotFacePicker value={{ ...LOOK, shape: "dome" }} onChange={() => undefined} />
      </>,
    );
    expect(screen.getAllByRole("radio", { name: "Round", checked: true })).toHaveLength(1);
    expect(screen.getAllByRole("radio", { name: "Blue", checked: true })).toHaveLength(2);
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
