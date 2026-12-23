import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BotMemoryList } from "./bot-memory-list.js";

const MEMORIES = [
  { id: "voice", text: "Posts are short.", source: "Launch", learnedAt: "12 Dec" },
  { id: "ask", text: "Ask before publishing." },
];
const button = (name: string, memory = "Posts are short.") =>
  screen.getByRole("button", { name, description: memory });

describe("BotMemoryList", () => {
  it("corrects a memory and gives the focus back to its button", async () => {
    const onEdit = vi.fn();
    render(<BotMemoryList memories={MEMORIES} onEdit={onEdit} />);
    await userEvent.click(button("Edit"));
    const field = screen.getByRole("textbox", { name: "Memory" });
    expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, " Posts are long. ");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onEdit).toHaveBeenCalledExactlyOnceWith("voice", "Posts are long.");
    await waitFor(() => expect(button("Edit")).toHaveFocus());
  });

  it("leaves the memory alone on Escape, or when nothing changed", async () => {
    const onEdit = vi.fn();
    render(<BotMemoryList memories={MEMORIES} onEdit={onEdit} />);
    await userEvent.click(button("Edit"));
    await userEvent.type(screen.getByRole("textbox"), "more{Escape}");
    expect(screen.getByText("Posts are short.")).toBeInTheDocument();
    await userEvent.click(button("Edit"));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("keeps what was typed when saving fails", async () => {
    render(
      <BotMemoryList memories={MEMORIES} onEdit={() => Promise.reject(new Error("Offline"))} />,
    );
    await userEvent.click(button("Edit"));
    await userEvent.type(screen.getByRole("textbox"), " Always");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Offline");
    expect(screen.getByRole("textbox")).toHaveValue("Posts are short. Always");
  });

  it("forgets only after asking, and repeats what will be lost", async () => {
    const onForget = vi.fn();
    render(<BotMemoryList memories={MEMORIES} onForget={onForget} />);
    await userEvent.click(button("Forget", "Ask before publishing."));
    const question = screen.getByRole("alertdialog", { name: "Forget this?" });
    expect(question).toHaveAccessibleDescription("Ask before publishing.");
    await userEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(onForget).not.toHaveBeenCalled();
    await userEvent.click(button("Forget", "Ask before publishing."));
    await userEvent.click(screen.getByRole("button", { name: "Forget" }));
    expect(onForget).toHaveBeenCalledExactlyOnceWith("ask");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("only reads when no action is given, and says when there is nothing", () => {
    const { rerender } = render(<BotMemoryList memories={MEMORIES} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<BotMemoryList memories={[]} />);
    expect(screen.getByText("Nothing remembered yet")).toBeInTheDocument();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <BotMemoryList memories={MEMORIES} onEdit={() => undefined} onForget={() => undefined} />,
    );
  });
});
