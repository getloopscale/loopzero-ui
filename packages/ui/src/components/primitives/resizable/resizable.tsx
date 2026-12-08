import { GripVertical } from "lucide-react";
import type { ComponentProps } from "react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { cn } from "../../../lib/cn.js";

/**
 * Resizable panes: a group of panels whose sizes the user drags, over `react-resizable-panels`.
 *
 * - `ResizablePanelGroup` lays the panels out in a row (`orientation="horizontal"`, the default)
 *   or a column (`"vertical"`).
 * - `ResizablePanel` takes `minSize`, `maxSize` and `defaultSize`: a number is pixels, a string
 *   without a unit is percent (`minSize={200}`, `maxSize="40"`).
 * - `ResizableHandle` is the separator between two panels. It has `role="separator"`, takes
 *   focus, moves with the arrow keys and reports its position in `aria-valuenow`. Give it an
 *   `aria-label` that names what it resizes. `withHandle` draws a grip.
 * - `useDefaultLayout({ id, panelIds?, storage? })` keeps the layout in `localStorage` (or the
 *   storage given) under `id`. With `panelIds`, each set of rendered panels keeps its own
 *   layout, so a pane that is hidden and shown again comes back at its size.
 *
 * The library measures its panels with `ResizeObserver`, so tests need an environment that
 * provides one (happy-dom does).
 */

function ResizablePanelGroup({ className, ...props }: ComponentProps<typeof Group>) {
  return (
    <Group
      data-slot="resizable-panel-group"
      className={cn("flex h-full w-full aria-[orientation=vertical]:flex-col", className)}
      {...props}
    />
  );
}

function ResizablePanel(props: ComponentProps<typeof Panel>) {
  return <Panel data-slot="resizable-panel" {...props} />;
}

interface ResizableHandleProps extends ComponentProps<typeof Separator> {
  /** Draw a grip in the middle of the separator. */
  withHandle?: boolean;
}

function ResizableHandle({ withHandle, className, ...props }: ResizableHandleProps) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        "relative flex w-px shrink-0 items-center justify-center bg-border transition-colors",
        "data-[separator=active]:bg-primary data-[separator=hover]:bg-primary/60",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1",
        // A wider invisible hit area than the 1px line.
        "after:-translate-x-1/2 after:absolute after:inset-y-0 after:left-1/2 after:w-1",
        "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        "aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1",
        "aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0",
        "aria-[orientation=horizontal]:after:-translate-y-1/2",
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div
          data-slot="resizable-handle-grip"
          className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border border-border bg-muted"
        >
          <GripVertical aria-hidden="true" className="size-2.5 text-muted-foreground" />
        </div>
      ) : null}
    </Separator>
  );
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup, useDefaultLayout };
export type { ResizableHandleProps };
