import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  useDefaultLayout,
} from "./resizable.js";

/** An in-memory stand-in for localStorage, so a test can read what the layout saved. */
function memoryStorage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
}

function Workbench({
  storage,
  showEditor = true,
}: {
  storage?: ReturnType<typeof memoryStorage>;
  showEditor?: boolean;
}) {
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "workbench",
    storage,
    panelIds: showEditor ? ["side", "agent", "editor"] : ["side", "agent"],
  });
  return (
    <ResizablePanelGroup
      id="workbench"
      defaultLayout={defaultLayout}
      onLayoutChanged={onLayoutChanged}
      style={{ width: 1000, height: 400 }}
    >
      <ResizablePanel id="side" defaultSize="20" minSize="10" maxSize="40">
        side
      </ResizablePanel>
      <ResizableHandle aria-label="Resize side bar" />
      <ResizablePanel id="agent" minSize={200}>
        agent
      </ResizablePanel>
      {showEditor ? (
        <>
          <ResizableHandle withHandle aria-label="Resize editor" />
          <ResizablePanel id="editor">editor</ResizablePanel>
        </>
      ) : null}
    </ResizablePanelGroup>
  );
}

// Dragging, the arrow keys, the size limits and the saved layout need real layout, which
// happy-dom does not compute (every element measures 0). They run in Chromium in
// tests/visual/resizable-behavior.spec.ts.
describe("Resizable panel group", () => {
  it("renders a separator the keyboard can reach, with its value", () => {
    render(<Workbench />);
    const handle = screen.getByRole("separator", { name: "Resize side bar" });

    expect(handle.getAttribute("tabindex")).toBe("0");
    expect(handle.getAttribute("aria-valuenow")).not.toBeNull();
  });

  it("keeps a layout per set of panels, so a pane that comes back finds its size", () => {
    const storage = memoryStorage();
    const { rerender } = render(<Workbench storage={storage} />);
    rerender(<Workbench storage={storage} showEditor={false} />);
    expect(screen.queryByRole("separator", { name: "Resize editor" })).toBeNull();
    rerender(<Workbench storage={storage} />);
    expect(screen.getByRole("separator", { name: "Resize editor" })).toBeTruthy();
  });

  it("marks each part with data-slot and draws a grip only when asked", () => {
    const { container } = render(<Workbench />);

    expect(container.querySelector('[data-slot="resizable-panel-group"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-slot="resizable-panel"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-slot="resizable-handle"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-slot="resizable-handle-grip"]')).toHaveLength(1);
  });

  it("has no axe violations", async () => {
    const { container } = render(<Workbench />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

it("names a handle the app left without a name", () => {
  const group = (
    <ResizablePanelGroup>
      <ResizablePanel>a</ResizablePanel>
      <ResizableHandle />
      <ResizablePanel>b</ResizablePanel>
    </ResizablePanelGroup>
  );
  const { rerender } = render(group);
  expect(screen.getByRole("separator", { name: "Resize panels" })).toBeInTheDocument();
  rerender(<I18nProvider locale="sv">{group}</I18nProvider>);
  expect(screen.getByRole("separator", { name: "Ändra panelstorlek" })).toBeInTheDocument();
});
