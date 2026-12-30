import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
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

  it("changes the style, and shows the eyes that style draws", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<BotFacePicker value={LOOK} onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "Character" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Minimal" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, style: "minimal" });
    rerender(<BotFacePicker value={{ ...LOOK, style: "minimal" }} onChange={onChange} />);
    await userEvent.click(screen.getByText("More options"));
    expect(screen.getByRole("radio", { name: "Bar" })).toBeChecked();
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

  it("adds hair, colors it and takes it off with its color", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<BotFacePicker value={LOOK} onChange={onChange} />);
    expect(screen.queryByRole("group", { name: "Hair color" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Sweep" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, hair: "sweep" });
    rerender(<BotFacePicker value={{ ...LOOK, hair: "sweep" }} onChange={onChange} />);
    const colors = within(screen.getByRole("group", { name: "Hair color" }));
    expect(colors.getByRole("radio", { name: "Pink" })).toBeChecked();
    await userEvent.click(colors.getByRole("radio", { name: "Green" }));
    const dyed = { ...LOOK, hair: "sweep", hairColor: "green" } as const;
    expect(onChange).toHaveBeenLastCalledWith(dyed);
    rerender(<BotFacePicker value={dyed} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "None" }));
    expect(onChange).toHaveBeenLastCalledWith(LOOK);
  });

  it("puts something on the head and takes it off", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<BotFacePicker value={LOOK} onChange={onChange} />);
    await userEvent.click(screen.getByText("More options"));
    await userEvent.click(screen.getByRole("radio", { name: "Hard hat" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, headwear: "hardhat" });
    rerender(<BotFacePicker value={{ ...LOOK, headwear: "hardhat" }} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Nothing on the head" }));
    expect(onChange).toHaveBeenLastCalledWith(LOOK);
  });

  it("takes off a hat that would hide the hair just picked, and keeps headphones", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <BotFacePicker value={{ ...LOOK, headwear: "cap" }} onChange={onChange} />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Sweep" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, hair: "sweep" });
    rerender(<BotFacePicker value={{ ...LOOK, headwear: "headphones" }} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Sweep" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...LOOK, headwear: "headphones", hair: "sweep" });
  });

  it("draws the shapes without hair, which would make them look alike", () => {
    const tile = (name: string) =>
      screen.getByRole("radio", { name }).parentElement?.querySelector("svg")?.innerHTML;
    const { unmount } = render(<BotFacePicker value={LOOK} onChange={() => undefined} />);
    const bald = tile("Heart");
    unmount();
    render(
      <BotFacePicker value={{ ...LOOK, hair: "puff", item: "mail" }} onChange={() => undefined} />,
    );
    expect(tile("Heart")).toBe(bald);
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

  it("speaks the language of the provider, and the app's own label wins", () => {
    render(
      <I18nProvider locale="sv">
        <BotFacePicker
          value={LOOK}
          onChange={() => undefined}
          labels={{ shapes: { round: "Boll" } }}
        />
      </I18nProvider>,
    );
    expect(screen.getByRole("group", { name: "Färg" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Blå" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Boll" })).toBeChecked();
  });
});
