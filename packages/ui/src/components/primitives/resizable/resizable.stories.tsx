import type { Story } from "@ladle/react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  useDefaultLayout,
} from "./resizable.js";

export default { title: "Primitives / Layout / Resizable" };

const pane = "flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground";

/** A side bar, an agent and an editor, as in an IDE. Drag a separator or focus it and use the arrow keys. */
export const Workbench: Story = () => (
  <div className="h-80 rounded-md border border-border">
    <ResizablePanelGroup id="story-workbench">
      <ResizablePanel defaultSize="20" minSize="10" maxSize="40">
        <div className={pane}>Side bar</div>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize side bar" />
      <ResizablePanel minSize={240}>
        <div className={pane}>Agent</div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize editor" />
      <ResizablePanel defaultSize="40">
        <div className={pane}>Editor</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  </div>
);

/** A terminal under the editor. */
export const Vertical: Story = () => (
  <div className="h-80 rounded-md border border-border">
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel defaultSize="70">
        <div className={pane}>Editor</div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize terminal" />
      <ResizablePanel minSize={80}>
        <div className={pane}>Terminal</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  </div>
);

/** The layout is kept in localStorage under the group's id, so it survives a reload. */
export const RememberedLayout: Story = () => {
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ id: "story-remembered" });
  return (
    <div className="h-80 rounded-md border border-border">
      <ResizablePanelGroup
        id="story-remembered"
        defaultLayout={defaultLayout}
        onLayoutChanged={onLayoutChanged}
      >
        <ResizablePanel id="left" defaultSize="50">
          <div className={pane}>Resize me, then reload</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize panes" />
        <ResizablePanel id="right">
          <div className={pane}>The size comes back</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};
