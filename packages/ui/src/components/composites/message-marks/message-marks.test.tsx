import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { MessageMarks } from "./message-marks.client.js";

describe("MessageMarks", () => {
  it("gives the message the chosen reaction, and takes it back", async () => {
    const onReact = vi.fn();
    const { rerender } = render(<MessageMarks onReact={onReact} />);
    await userEvent.click(screen.getByRole("button", { name: "Add a reaction" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "🎉" }));
    expect(onReact).toHaveBeenLastCalledWith("🎉");

    rerender(<MessageMarks onReact={onReact} reaction="🎉" />);
    expect(screen.queryByRole("button", { name: "Add a reaction" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Take back 🎉" }));
    expect(onReact).toHaveBeenLastCalledWith(undefined);
  });

  it("pins and unpins", async () => {
    const onPin = vi.fn();
    const { rerender } = render(<MessageMarks onPin={onPin} />);
    await userEvent.click(screen.getByRole("button", { name: "Pin" }));
    expect(onPin).toHaveBeenLastCalledWith(true);
    rerender(<MessageMarks onPin={onPin} pinned />);
    await userEvent.click(screen.getByRole("button", { name: "Unpin" }));
    expect(onPin).toHaveBeenLastCalledWith(false);
  });

  it("offers only what the app handles", () => {
    render(<MessageMarks onPin={() => undefined} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <MessageMarks reaction="👍" onReact={() => undefined} pinned onPin={() => undefined} />,
    );
  });
});
