import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { type MentionItem, MentionMenu } from "./mention-menu.js";

const items: MentionItem[] = [
  { id: "1", label: "/clear", description: "Reset session" },
  { id: "2", label: "/help", description: "Show help" },
  { id: "3", label: "/undo", description: "Undo last action" },
];

describe("MentionMenu", () => {
  it("renders nothing when closed", () => {
    const { container } = render(
      <MentionMenu
        open={false}
        trigger="/"
        items={items}
        onSelect={() => undefined}
        onClose={() => undefined}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders items and default title when open", () => {
    render(
      <MentionMenu
        open
        trigger="/"
        items={items}
        onSelect={() => undefined}
        onClose={() => undefined}
      />,
    );
    expect(screen.getByText("Commands")).toBeInTheDocument();
    expect(screen.getByText("/clear")).toBeInTheDocument();
    expect(screen.getByText("/help")).toBeInTheDocument();
  });

  it("renders empty state when items is empty", () => {
    render(
      <MentionMenu
        open
        trigger="@"
        items={[]}
        onSelect={() => undefined}
        onClose={() => undefined}
        emptyLabel="Nothing here"
      />,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("calls onSelect when an item is clicked", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <MentionMenu open trigger="/" items={items} onSelect={onSelect} onClose={() => undefined} />,
    );
    await user.click(screen.getByRole("option", { name: /\/undo/i }));
    expect(onSelect).toHaveBeenCalledWith(items[2]);
  });

  it("invokes onClose when Escape is pressed", () => {
    const onClose = vi.fn();
    render(
      <MentionMenu open trigger="/" items={items} onSelect={() => undefined} onClose={onClose} />,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("invokes onSelect on Enter with the first item by default", () => {
    const onSelect = vi.fn();
    render(
      <MentionMenu open trigger="/" items={items} onSelect={onSelect} onClose={() => undefined} />,
    );
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(items[0]);
  });

  it("moves selection down with ArrowDown and picks the new active item on Enter", () => {
    const onSelect = vi.fn();
    render(
      <MentionMenu open trigger="/" items={items} onSelect={onSelect} onClose={() => undefined} />,
    );
    fireEvent.keyDown(window, { key: "ArrowDown" });
    fireEvent.keyDown(window, { key: "ArrowDown" });
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(items[2]);
  });

  it("does not call onSelect on Enter when items is empty", () => {
    const onSelect = vi.fn();
    render(
      <MentionMenu open trigger="/" items={[]} onSelect={onSelect} onClose={() => undefined} />,
    );
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <MentionMenu open={true} trigger="/" items={items} onSelect={() => {}} onClose={() => {}} />,
    );
  });
});

describe("MentionMenu outside click", () => {
  it("calls onClose once when the pointer goes down outside the menu", () => {
    const onClose = vi.fn();
    render(
      <div>
        <button type="button">Outside</button>
        <MentionMenu open trigger="/" items={items} onSelect={() => {}} onClose={onClose} />
      </div>,
    );
    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose when the pointer goes down inside the menu", () => {
    const onClose = vi.fn();
    render(<MentionMenu open trigger="/" items={items} onSelect={() => {}} onClose={onClose} />);
    fireEvent.pointerDown(screen.getByRole("listbox"));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("MentionMenu keyboard", () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ id: `${i}`, label: `/command-${i}` }));

  it("keeps the highlighted item in view", () => {
    const scrolled = vi.spyOn(HTMLElement.prototype, "scrollIntoView");
    render(<MentionMenu open trigger="/" items={many} onSelect={() => {}} onClose={() => {}} />);
    scrolled.mockClear();
    fireEvent.keyDown(window, { key: "ArrowDown" });
    expect(scrolled).toHaveBeenCalledWith({ block: "nearest" });
    expect(scrolled.mock.contexts[0]).toBe(screen.getByRole("option", { name: "/command-1" }));
    scrolled.mockRestore();
  });

  it("picks the highlighted item with Tab", () => {
    const onSelect = vi.fn();
    render(<MentionMenu open trigger="/" items={many} onSelect={onSelect} onClose={() => {}} />);
    fireEvent.keyDown(window, { key: "ArrowDown" });
    fireEvent.keyDown(window, { key: "Tab" });
    expect(onSelect).toHaveBeenCalledWith(many[1]);
  });

  it("leaves Enter to the input method while a word is being composed", () => {
    const onSelect = vi.fn();
    render(<MentionMenu open trigger="/" items={many} onSelect={onSelect} onClose={() => {}} />);
    fireEvent.keyDown(window, { key: "Enter", isComposing: true });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("says which item is highlighted", () => {
    const onActiveChange = vi.fn();
    render(
      <MentionMenu
        open
        id="menu"
        trigger="/"
        items={many}
        onSelect={() => {}}
        onClose={() => {}}
        onActiveChange={onActiveChange}
      />,
    );
    fireEvent.keyDown(window, { key: "ArrowDown" });
    const active = screen.getByRole("option", { selected: true });
    expect(active).toHaveTextContent("/command-1");
    expect(onActiveChange).toHaveBeenLastCalledWith(active.id);
    expect(screen.getByRole("listbox")).toHaveAttribute("id", "menu");
  });

  it("speaks the locale of the app", () => {
    render(
      <I18nProvider locale="sv">
        <MentionMenu open trigger="/" items={[]} onSelect={() => {}} onClose={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByText("Kommandon")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Inga träffar");
  });
});
