import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgentComposer } from "./agent-composer.js";

const commands = [
  { id: "1", label: "/clear", description: "Reset session" },
  { id: "2", label: "/help", description: "Show help" },
];

const files = [
  { id: "1", label: "src/Foo.tsx", description: "modified" },
  { id: "2", label: "src/Bar.tsx", description: "new" },
];

const memories = [
  { id: "1", label: "#alignment-grid", description: "snap not stiffness" },
  { id: "2", label: "#auth", description: "OAuth PKCE" },
];

function Harness({ onSubmit }: { onSubmit?: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <AgentComposer
      value={value}
      onValueChange={setValue}
      onSubmit={onSubmit}
      commands={commands}
      files={files}
      memories={memories}
    />
  );
}

describe("AgentComposer", () => {
  it("draws the compact composer unless another variant is asked for", () => {
    const { container, rerender } = render(<AgentComposer value="" onValueChange={() => {}} />);
    const form = container.querySelector("form");
    expect(form).toHaveAttribute("data-variant", "compact");
    rerender(<AgentComposer variant="default" value="" onValueChange={() => {}} />);
    expect(form).toHaveAttribute("data-variant", "default");
  });

  it("lets the app name what a trigger lists", () => {
    render(
      <AgentComposer
        value="@"
        onValueChange={() => {}}
        files={[{ id: "scout", label: "Scout" }]}
        menuTitles={{ "@": "Bots" }}
      />,
    );
    expect(screen.getByRole("listbox", { name: "Bots" })).toBeInTheDocument();
  });

  it("does not show a menu when no trigger is active", () => {
    render(<Harness />);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("opens the commands menu when the value ends with `/`", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "/" } });
    expect(screen.getByRole("listbox", { name: /commands/i })).toBeInTheDocument();
    expect(screen.getByText("/clear")).toBeInTheDocument();
  });

  it("filters commands as the user types", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "/he" } });
    expect(screen.getByText("/help")).toBeInTheDocument();
    expect(screen.queryByText("/clear")).toBeNull();
  });

  it("opens the files menu for `@` after a space", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "look at @" } });
    expect(screen.getByRole("listbox", { name: /files/i })).toBeInTheDocument();
    expect(screen.getByText("src/Foo.tsx")).toBeInTheDocument();
  });

  it("opens the memories menu for `#`", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "#" } });
    expect(screen.getByRole("listbox", { name: /memories/i })).toBeInTheDocument();
    expect(screen.getByText("#alignment-grid")).toBeInTheDocument();
  });

  it("replaces the trigger token when an item is selected via click", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "/he" } });
    await user.click(screen.getByRole("option", { name: /\/help/i }));
    expect(ta.value).toBe("/help ");
  });

  it("returns focus to the textarea after selecting an item via click", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "/he" } });
    await user.click(screen.getByRole("option", { name: /\/help/i }));
    // Clicking the menu item moves focus to the button; the composer must hand
    // it back so the user keeps typing without reaching for the mouse again.
    expect(ta).toHaveFocus();
    // …and the caret sits after the inserted token, ready for the next keystroke.
    expect(ta.selectionStart).toBe(ta.value.length);
  });

  it("closes the menu on Escape and lets the user keep typing", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "/" } });
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("submits on Enter when no trigger is active", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "hello there" } });
    fireEvent.keyDown(ta, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("hello there");
  });

  it("does not submit on Enter while menu is open — Enter picks the active item instead", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "/" } });
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(ta.value).toBe("/clear ");
  });

  // A browser runs microtasks between two listeners of one key press, so the menu has already picked
  // the item, closed and re-rendered by the time the textarea sees the Enter.
  it("does not submit the item that the same Enter has just picked", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "/" } });
    fireEvent.keyDown(window, { key: "Enter" });
    expect(ta.value).toBe("/clear ");
    const sameEnter = createEvent.keyDown(ta, { key: "Enter" });
    sameEnter.preventDefault();
    fireEvent(ta, sameEnter);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits on Enter for a path typed mid-sentence", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "copy it to /tmp/out" } });
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.keyDown(ta, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("copy it to /tmp/out");
    expect(ta.value).toBe("copy it to /tmp/out");
  });

  it("does not replace a mid-sentence slash word with a command", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "run /c" } });
    fireEvent.keyDown(ta, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("run /c");
    expect(ta.value).not.toContain("/clear");
  });

  it("opens the menu for `/cl` and Enter inserts the command", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: "/cl" } });
    expect(screen.getByText("/clear")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(ta.value).toBe("/clear ");
  });

  it("shows no menu once a command argument has started", () => {
    render(<Harness />);
    const ta = screen.getByRole("textbox");
    fireEvent.change(ta, { target: { value: "/export /tmp/x" } });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("still opens the files menu for `@` mid-sentence", () => {
    render(
      <AgentComposer
        value="see @rea"
        onValueChange={() => {}}
        files={[{ id: "1", label: "README.md" }]}
      />,
    );
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });
});

describe("AgentComposer with a menu open", () => {
  it("ties the text field to the highlighted item, so a screen reader says it", () => {
    render(<Harness />);
    const field = screen.getByRole("textbox");
    expect(field).not.toHaveAttribute("aria-activedescendant");
    fireEvent.change(field, { target: { value: "/" } });
    expect(field).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    fireEvent.keyDown(field, { key: "ArrowDown" });
    const active = screen.getByRole("option", { name: /help/ });
    expect(field).toHaveAttribute("aria-activedescendant", active.id);
  });

  it("opens for a trigger typed in the middle and keeps the text after it", () => {
    render(<Harness />);
    const field = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "read  and explain it" } });
    fireEvent.change(field, {
      target: { value: "read @Foo and explain it", selectionStart: 9, selectionEnd: 9 },
    });
    fireEvent.click(screen.getByRole("option", { name: /Foo/ }));
    expect(field.value).toBe("read @src/Foo.tsx and explain it");
    expect(field.selectionStart).toBe("read @src/Foo.tsx ".length);
  });

  it("shows the empty text of a trigger, and Enter still sends", () => {
    const onSubmit = vi.fn();
    render(
      <AgentComposer
        value="@nothing"
        onValueChange={() => {}}
        onSubmit={onSubmit}
        files={files}
        emptyLabels={{ "@": "No file with that name" }}
      />,
    );
    expect(screen.getByText("No file with that name")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("@nothing");
  });

  it("passes keys it does not use on to the app while the menu is open", () => {
    const onKeyDown = vi.fn();
    render(
      <AgentComposer
        value="/"
        onValueChange={() => {}}
        commands={commands}
        textareaProps={{ onKeyDown }}
      />,
    );
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "a" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
