import { GripVertical } from "lucide-react";
import type { ComponentProps } from "react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * Resizable panes: a group of panels whose sizes the user drags, over `react-resizable-panels`.
 *
 * - `ResizablePanelGroup` lays the panels out in a row (`orientation="horizontal"`, the default)
 *   or a column (`"vertical"`).
 * - `ResizablePanel` takes `minSize`, `maxSize` and `defaultSize`: a number is pixels, a string
 *   without a unit is percent (`minSize={200}`, `maxSize="40"`).
 * - `ResizableHandle` is the separator between two panels. It has `role="separator"`, takes
 *   focus, moves with the arrow keys and reports its position in `aria-valuenow`. Give it an
 *   `aria-label` that names what it resizes; without one it is "Resize panels". `withHandle` draws a grip.
 * - `useDefaultLayout({ id, panelIds?, storage? })` keeps the layout in `localStorage` (or the
 *   storage given) under `id`. With `panelIds`, each set of rendered panels keeps its own
 *   layout, so a pane that is hidden and shown again comes back at its size.
 *
 * The library measures its panels with `ResizeObserver`, so tests need an environment that
 * provides one (happy-dom does).
 */

const TARGET_SIZE = { coarse: 24, fine: 10 };

function ResizablePanelGroup({ className, ...props }: ComponentProps<typeof Group>) {
  return (
    <Group
      data-slot="resizable-panel-group"
      // The library takes 20px for a finger, below the 24px a target needs.
      resizeTargetMinimumSize={TARGET_SIZE}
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
  const t = useLabels();
  return (
    <Separator
      data-slot="resizable-handle"
      aria-label={props["aria-labelledby"] ? undefined : t("resizable.handle")}
      className={cn(
        "bg-border relative flex w-px shrink-0 items-center justify-center transition-colors",
        "data-[separator=active]:bg-primary data-[separator=hover]:bg-primary/60",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        // A wider invisible hit area than the 1px line.
        "after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2",
        "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        "aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1",
        "aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0",
        "aria-[orientation=horizontal]:after:-translate-y-1/2",
        "[&[aria-orientation=horizontal]>[data-slot=resizable-handle-grip]]:rotate-90",
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div
          data-slot="resizable-handle-grip"
          className="border-border bg-muted z-10 flex h-4 w-3 items-center justify-center rounded-xs border"
        >
          <GripVertical aria-hidden="true" className="text-muted-foreground size-2.5" />
        </div>
      ) : null}
    </Separator>
  );
}

export type { ResizableHandleProps };
export { ResizableHandle, ResizablePanel, ResizablePanelGroup, useDefaultLayout };
