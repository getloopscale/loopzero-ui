import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { DeleteBotButton } from "./delete-bot-button.js";

describe("DeleteBotButton", () => {
  it("deletes only after the person confirms", async () => {
    const onDelete = vi.fn();
    render(<DeleteBotButton botName="Quill" onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete bot" }));
    expect(screen.getByRole("alertdialog", { name: "Delete Quill?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(onDelete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Delete bot" }));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("stays open and says why it failed", async () => {
    render(
      <DeleteBotButton
        botName="Quill"
        onDelete={() => Promise.reject(new Error("It is running"))}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Delete bot" }));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("It is running");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<DeleteBotButton botName="Quill" onDelete={() => undefined} />);
  });
});
