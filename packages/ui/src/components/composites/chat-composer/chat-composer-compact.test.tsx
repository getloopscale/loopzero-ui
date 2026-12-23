import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { ChatComposer } from "./chat-composer.js";

/** jsdom lays nothing out, so the content height is modelled as 24px per line of text. */
const LINE_PX = 24;

function setWindowHeight(px: number) {
  Object.defineProperty(window, "innerHeight", { configurable: true, value: px });
}

function Harness({
  onSubmit,
  initial = "",
}: {
  onSubmit?: (v: string) => void;
  initial?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <ChatComposer
      variant="compact"
      value={value}
      onValueChange={setValue}
      {...(onSubmit ? { onSubmit } : {})}
    />
  );
}

describe("ChatComposer variant='compact'", () => {
  const originalHeight = window.innerHeight;

  beforeEach(() => {
    vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(function (
      this: HTMLTextAreaElement,
    ) {
      return this.value.split("\n").length * LINE_PX;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setWindowHeight(originalHeight);
  });

  it("starts as a single row", () => {
    render(<Harness />);
    expect(screen.getByRole("textbox", { name: "Chat message" })).toHaveAttribute("rows", "1");
  });

  it("grows with its text while under the ceiling, without a scrollbar", async () => {
    setWindowHeight(400);
    const user = userEvent.setup();
    render(<Harness />);
    const box = screen.getByRole("textbox", { name: "Chat message" });
    await user.type(box, "one{Shift>}{Enter}{/Shift}two{Shift>}{Enter}{/Shift}three");
    expect(box.style.height).toBe(`${3 * LINE_PX}px`);
    expect(box.style.overflowY).toBe("hidden");
  });

  it("stops at eight lines on a short window and scrolls past it", () => {
    // 40% of 400px is 160px, less than eight lines (192px), so eight lines win.
    setWindowHeight(400);
    render(<Harness initial={Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n")} />);
    const box = screen.getByRole("textbox", { name: "Chat message" });
    expect(box.style.height).toBe(`${8 * LINE_PX}px`);
    expect(box.style.overflowY).toBe("auto");
  });

  it("stops at 40% of a tall window and scrolls past it", () => {
    setWindowHeight(1000);
    render(<Harness initial={Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n")} />);
    const box = screen.getByRole("textbox", { name: "Chat message" });
    expect(box.style.height).toBe("400px");
    expect(box.style.overflowY).toBe("auto");
  });

  it("recomputes the ceiling when the window is resized", () => {
    setWindowHeight(1000);
    render(<Harness initial={Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n")} />);
    const box = screen.getByRole("textbox", { name: "Chat message" });
    act(() => {
      setWindowHeight(400);
      window.dispatchEvent(new Event("resize"));
    });
    expect(box.style.height).toBe(`${8 * LINE_PX}px`);
  });

  it("fits its text again when a hidden composer is shown or its width changes", () => {
    let notify: (width: number) => void = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          notify = (width) =>
            callback(
              [{ contentRect: { width } } as ResizeObserverEntry],
              this as unknown as ResizeObserver,
            );
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    // Inside `display: none` the text has no height to measure.
    const content = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get");
    content.mockReturnValue(0);
    render(<Harness />);
    const box = screen.getByRole("textbox", { name: "Chat message" });
    expect(box.style.height).toBe("0px");
    content.mockReturnValue(LINE_PX);
    act(() => notify(300));
    expect(box.style.height).toBe(`${LINE_PX}px`);
    content.mockReturnValue(2 * LINE_PX);
    act(() => notify(150));
    expect(box.style.height).toBe(`${2 * LINE_PX}px`);
    vi.unstubAllGlobals();
  });

  it("sends on Enter and breaks the line on Shift+Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const box = screen.getByRole("textbox", { name: "Chat message" });
    await user.type(box, "line1{Shift>}{Enter}{/Shift}line2");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(box).toHaveValue("line1\nline2");
    await user.type(box, "{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("line1\nline2");
  });

  it("sends from the round button and turns it into Stop while running", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const { rerender } = render(
      <ChatComposer
        variant="compact"
        value="hello"
        onValueChange={() => undefined}
        onSubmit={onSubmit}
      />,
    );
    const send = screen.getByRole("button", { name: "Send message" });
    expect(send).toHaveClass("rounded-full");
    await user.click(send);
    expect(onSubmit).toHaveBeenCalledWith("hello");

    rerender(
      <ChatComposer
        variant="compact"
        value="hello"
        onValueChange={() => undefined}
        running
        onStop={onStop}
      />,
    );
    expect(screen.queryByRole("button", { name: "Send message" })).not.toBeInTheDocument();
    const stop = screen.getByRole("button", { name: "Stop generation" });
    expect(stop).toHaveClass("rounded-full");
    await user.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("renders the leading and trailing slots around the send button", () => {
    render(
      <ChatComposer
        variant="compact"
        value=""
        onValueChange={() => undefined}
        leadingActions={<button type="button">Add</button>}
        trailingActions={<span data-testid="model">model-x</span>}
      />,
    );
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    const model = screen.getByTestId("model");
    const send = screen.getByRole("button", { name: "Send message" });
    expect(model.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("marks the form with its variant and draws no divider above the action row", () => {
    const { container } = render(
      <ChatComposer variant="compact" value="" onValueChange={() => undefined} />,
    );
    const form = container.querySelector('[data-slot="chat-composer"]');
    expect(form).toHaveAttribute("data-variant", "compact");
    expect(container.querySelector(".border-t")).toBeNull();
  });

  it("has no axe accessibility violations", async () => {
    const { container } = render(
      <ChatComposer variant="compact" value="" onValueChange={() => undefined} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("ChatComposer default variant", () => {
  it("starts at two rows and otherwise looks like the compact one", () => {
    const { container, rerender } = render(<ChatComposer value="hi" onValueChange={() => {}} />);
    const form = container.querySelector("form");
    const look = () => [
      form?.className,
      screen.getByRole("textbox").className,
      screen.getByRole("button", { name: "Send message" }).className,
    ];
    expect(form).toHaveAttribute("data-variant", "default");
    expect(screen.getByRole("textbox")).toHaveAttribute("rows", "2");
    const defaultLook = look();
    rerender(<ChatComposer variant="compact" value="hi" onValueChange={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("rows", "1");
    expect(look()).toEqual(defaultLook);
  });
});
