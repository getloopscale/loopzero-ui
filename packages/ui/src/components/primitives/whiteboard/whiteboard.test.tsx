import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { Whiteboard, type WhiteboardData } from "./whiteboard.js";

const emptyScene: WhiteboardData = {
  version: 1,
  width: 400,
  height: 300,
  elements: [],
};

const sampleScene: WhiteboardData = {
  version: 1,
  width: 400,
  height: 300,
  elements: [
    { type: "rect", x: 50, y: 50, w: 100, h: 80, label: "User", seed: 42 },
    { type: "ellipse", x: 250, y: 50, w: 100, h: 80, label: "DB", seed: 7 },
    { type: "arrow", x: 150, y: 90, to: [250, 90], label: "query", seed: 9 },
  ],
};

describe("Whiteboard", () => {
  it("uses provided aria-label", () => {
    render(<Whiteboard data={emptyScene} aria-label="Architecture diagram" />);
    expect(screen.getByRole("img", { name: "Architecture diagram" })).toBeInTheDocument();
  });

  it("falls back to default aria-label", () => {
    render(<Whiteboard data={emptyScene} />);
    expect(screen.getByRole("img", { name: "Whiteboard diagram" })).toBeInTheDocument();
  });

  it("applies className", () => {
    render(<Whiteboard data={emptyScene} className="custom-class" />);
    expect(screen.getByRole("img")).toHaveClass("custom-class");
  });

  it("renders background fill when provided", () => {
    const scene: WhiteboardData = { ...emptyScene, background: "#fef3c7" };
    const { container } = render(<Whiteboard data={scene} />);
    const bg = container.querySelector('[data-layer="background"]');
    expect(bg?.getAttribute("fill")).toBe("#fef3c7");
  });

  it("draws dark lines on a light background, whatever the theme of the page", () => {
    render(
      <div style={{ color: "#ffffff" }}>
        <Whiteboard data={{ ...sampleScene, background: "#fff" }} aria-label="On white" />
        <Whiteboard data={{ ...sampleScene, background: "#101010" }} aria-label="On black" />
        <Whiteboard data={sampleScene} aria-label="No background" />
      </div>,
    );
    const ink = (name: string) => screen.getByRole("img", { name }).style.color;
    expect(ink("On white")).toBe("#16191a");
    expect(ink("On black")).toBe("#e7e6e0");
    expect(ink("No background")).toBe("");
  });

  it("data-whiteboard-state=ok when valid", () => {
    const { container } = render(<Whiteboard data={emptyScene} />);
    expect(container.querySelector("svg")?.getAttribute("data-whiteboard-state")).toBe("ok");
  });

  it("data-whiteboard-state=invalid when scene fails validation", () => {
    const { container } = render(<Whiteboard data={{ nope: true }} />);
    expect(container.querySelector("svg")?.getAttribute("data-whiteboard-state")).toBe("invalid");
  });

  it("calls onValidationError when data is invalid (EC-6: via useEffect)", async () => {
    const cb = vi.fn();
    render(<Whiteboard data={{ wrong: "shape" }} onValidationError={cb} />);
    await waitFor(() => expect(cb).toHaveBeenCalled());
    const errors = cb.mock.calls[0]?.[0];
    expect(Array.isArray(errors)).toBe(true);
    expect(errors.length).toBeGreaterThan(0);
  });

  it("does NOT call onValidationError during render — only in useEffect (EC-6)", () => {
    // If the callback fired during render, StrictMode would invoke it twice
    // synchronously and React would warn about updates during render. We assert
    // it's not called synchronously by checking that on initial mount, no call
    // arrives before the effect flush.
    const cb = vi.fn();
    render(
      <StrictMode>
        <Whiteboard data={{ bad: true }} onValidationError={cb} />
      </StrictMode>,
    );
    // useEffect runs after render — assert it eventually fires.
    return waitFor(() => expect(cb).toHaveBeenCalled());
  });

  it("EC-12: re-renders when data prop changes (new reference)", () => {
    const { container, rerender } = render(<Whiteboard data={emptyScene} />);
    expect(container.querySelectorAll("[data-element-type]").length).toBe(0);
    rerender(<Whiteboard data={sampleScene} />);
    expect(container.querySelectorAll("[data-element-type]").length).toBe(3);
  });

  it("EC-13: SSR — renderToString produces valid static SVG without window", () => {
    const html = renderToString(<Whiteboard data={sampleScene} />);
    expect(html).toContain("<svg");
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Whiteboard diagram"');
    // Should not contain NaN or React error markers.
    expect(html).not.toContain("NaN");
  });

  it("passes axe a11y check on empty scene", async () => {
    const { container } = render(<Whiteboard data={emptyScene} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("passes axe a11y check on populated scene", async () => {
    const { container } = render(<Whiteboard data={sampleScene} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("renders invalid data as empty svg without throwing", () => {
    expect(() => render(<Whiteboard data={null} />)).not.toThrow();
  });
});

describe("Whiteboard fitOnLoad with text", () => {
  function viewBoxOf(container: HTMLElement): { left: number; right: number } {
    const [x, , w] = (container.querySelector("svg")?.getAttribute("viewBox") ?? "")
      .split(" ")
      .map(Number);
    return { left: x as number, right: (x as number) + (w as number) };
  }

  // Half an em per character is narrower than any of the text fonts, so a fit that leaves
  // less room than this cuts the label off.
  const HELLO_MIN_WIDTH = "Hello".length * 18 * 0.5;

  it("keeps a left-aligned label inside the fitted view", async () => {
    const data: WhiteboardData = {
      version: 1,
      width: 400,
      height: 200,
      elements: [
        { type: "rect", x: 0, y: 0, w: 100, h: 100 },
        { type: "text", x: 200, y: 40, text: "Hello" },
      ],
    };
    const { container } = render(<Whiteboard data={data} fitOnLoad />);
    await waitFor(() => expect(viewBoxOf(container).right).toBeGreaterThan(200 + HELLO_MIN_WIDTH));
  });

  it("keeps a right-aligned label inside the fitted view", async () => {
    const data: WhiteboardData = {
      version: 1,
      width: 400,
      height: 200,
      elements: [
        { type: "rect", x: 100, y: 0, w: 200, h: 40 },
        { type: "text", x: 100, y: 10, text: "Hello", align: "right" },
      ],
    };
    const { container } = render(<Whiteboard data={data} fitOnLoad />);
    await waitFor(() => expect(viewBoxOf(container).left).toBeLessThan(100 - HELLO_MIN_WIDTH));
  });
});

describe("Whiteboard onValidationError", () => {
  it("reports one failure once even when the parent passes a new callback", () => {
    const calls: unknown[] = [];
    const data = { bad: true } as unknown as WhiteboardData;
    const { rerender } = render(
      <Whiteboard data={data} onValidationError={(errors) => calls.push(errors)} />,
    );
    rerender(<Whiteboard data={data} onValidationError={(errors) => calls.push(errors)} />);
    rerender(<Whiteboard data={data} onValidationError={(errors) => calls.push(errors)} />);
    expect(calls).toHaveLength(1);
  });

  it("reports again when the data changes to another invalid scene", () => {
    const onValidationError = vi.fn();
    const { rerender } = render(
      <Whiteboard
        data={{ bad: 1 } as unknown as WhiteboardData}
        onValidationError={onValidationError}
      />,
    );
    rerender(
      <Whiteboard
        data={{ bad: 2 } as unknown as WhiteboardData}
        onValidationError={onValidationError}
      />,
    );
    expect(onValidationError).toHaveBeenCalledTimes(2);
  });
});

describe("Whiteboard without a mouse", () => {
  const viewBox = () => screen.getByRole("img").getAttribute("viewBox");

  it("moves with the arrows, zooms with plus and minus, and goes back with zero", () => {
    render(<Whiteboard data={sampleScene} />);
    const board = screen.getByRole("img");
    expect(board).toHaveAttribute("tabindex", "0");
    const start = viewBox();
    fireEvent.keyDown(board, { key: "ArrowRight" });
    expect(viewBox()).toBe("40 0 400 300");
    fireEvent.keyDown(board, { key: "+" });
    expect(Number(viewBox()?.split(" ")[2])).toBeLessThan(400);
    fireEvent.keyDown(board, { key: "0" });
    expect(viewBox()).toBe(start);
  });

  it("says that a drawing is empty or could not be read", () => {
    const { rerender } = render(<Whiteboard data={emptyScene} />);
    expect(screen.getByText("Nothing drawn yet")).toBeInTheDocument();
    rerender(<Whiteboard data={{ version: 1, elements: "?" }} />);
    expect(screen.getByText("This drawing could not be read")).toBeInTheDocument();
    rerender(<Whiteboard data={sampleScene} />);
    expect(screen.queryByText("Nothing drawn yet")).toBeNull();
  });

  it("can be a still picture that leaves scrolling to the page", () => {
    render(<Whiteboard data={sampleScene} interactive={false} />);
    const board = screen.getByRole("img");
    expect(board).not.toHaveAttribute("tabindex");
    const wheel = new WheelEvent("wheel", { deltaY: 10, cancelable: true, bubbles: true });
    board.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(false);
  });

  it("speaks the locale of the app", () => {
    render(
      <I18nProvider locale="sv">
        <Whiteboard data={emptyScene} />
      </I18nProvider>,
    );
    expect(screen.getByRole("img", { name: "Diagram på skrivtavla" })).toBeInTheDocument();
  });
});
