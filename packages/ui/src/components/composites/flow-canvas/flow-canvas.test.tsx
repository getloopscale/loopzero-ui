import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { FlowCanvas, type FlowNode } from "./flow-canvas.client.js";

const start = { id: "start", title: "Every day at 09:00" };
const nodes: FlowNode[] = [
  { id: "read", title: "Scout", detail: "Read the news", state: "done" },
  {
    id: "if",
    title: "Is it about us?",
    branches: [
      { label: "Yes", nodes: [{ id: "tell", title: "Tell me", state: "waiting" }] },
      { label: "No", nodes: [] },
    ],
  },
];
const kinds = [{ value: "ask", label: "Ask a bot" }];

describe("FlowCanvas", () => {
  it("opens in the middle of a flow wider than its place, and stays there when it grows", () => {
    let wide = 600;
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => wide);
    const { rerender } = render(<FlowCanvas data-testid="canvas" start={start} nodes={nodes} />);
    expect(screen.getByTestId("canvas").scrollLeft).toBe(100);
    wide = 900;
    rerender(<FlowCanvas data-testid="canvas" start={start} nodes={[...nodes]} />);
    expect(screen.getByTestId("canvas").scrollLeft).toBe(250);
    vi.restoreAllMocks();
  });

  it("opens a step, and the start as one", async () => {
    const onSelect = vi.fn();
    render(<FlowCanvas start={start} nodes={nodes} selected="read" onSelect={onSelect} />);
    expect(screen.getByRole("button", { name: /Scout/, pressed: true })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Every day/ }));
    await userEvent.click(screen.getByRole("button", { name: /Tell me/ }));
    expect(onSelect.mock.calls).toEqual([["start"], ["tell"]]);
  });

  it("says where a new step goes, in the main line and inside a way", async () => {
    const onInsert = vi.fn();
    render(<FlowCanvas start={start} nodes={nodes} kinds={kinds} onInsert={onInsert} />);
    const add = async (button: HTMLElement) => {
      await userEvent.click(button);
      await userEvent.click(await screen.findByRole("menuitem", { name: "Ask a bot" }));
    };
    await add(screen.getByRole("button", { name: "Add a step after Every day at 09:00" }));
    await add(screen.getByRole("button", { name: "Add a step after Is it about us?" }));
    const yes = within(screen.getByRole("group", { name: "Yes" }));
    await add(yes.getByRole("button", { name: "Add a step after Tell me" }));
    const no = within(screen.getByRole("group", { name: "No" }));
    await add(no.getByRole("button", { name: "Add a step after No" }));
    expect(onInsert.mock.calls).toEqual([
      ["ask", { index: 0 }],
      ["ask", { index: 2 }],
      ["ask", { in: { id: "if", branch: 0 }, index: 1 }],
      ["ask", { in: { id: "if", branch: 1 }, index: 0 }],
    ]);
  });

  it("writes how a step went", () => {
    render(<FlowCanvas start={start} nodes={nodes} />);
    expect(screen.getByRole("button", { name: /Scout/ })).toHaveTextContent("Done");
    expect(screen.getByRole("button", { name: /Tell me/ })).toHaveTextContent("Waiting");
  });

  it("offers no change to a flow that is only shown", () => {
    render(<FlowCanvas start={start} nodes={nodes} kinds={kinds} />);
    expect(screen.queryByRole("button", { name: /Add a step/ })).toBeNull();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <FlowCanvas
        aria-label="Flow"
        role="region"
        start={start}
        nodes={nodes}
        kinds={kinds}
        onInsert={() => undefined}
      />,
    );
  });
});
