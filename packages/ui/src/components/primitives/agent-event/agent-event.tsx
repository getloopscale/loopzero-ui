"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Edit3,
  FilePlus,
  FileSearch,
  Hammer,
  Loader2,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import type {
  AgentEvent as AgentEventModel,
  AgentEventStatus,
  AgentEventType,
} from "../../../types/agent.js";

const typeIcon: Record<AgentEventType, IconComponent> = {
  command: Terminal,
  file_read: FileSearch,
  file_write: FilePlus,
  edit: Edit3,
  lint: ShieldCheck,
  typecheck: ShieldCheck,
  build: Hammer,
  tool: Wrench,
};

const statusIcon: Record<AgentEventStatus, IconComponent> = {
  pending: CircleDot,
  running: Loader2,
  success: CheckCircle2,
  failed: AlertTriangle,
};

const statusColor: Record<AgentEventStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-primary",
  success: "text-success",
  failed: "text-destructive",
};

const statusLabel = {
  pending: "agentEvent.pending",
  running: "agentEvent.running",
  success: "agentEvent.success",
  failed: "agentEvent.failed",
} as const satisfies Record<AgentEventStatus, MessageKey>;

interface AgentEventProps extends HTMLAttributes<HTMLDivElement> {
  event: AgentEventModel;
  /**
   * If true, clicking the row toggles `event.detail` visibility.
   */
  collapsible?: boolean;
  /**
   * Whether the event starts expanded. Only the initial state: the component keeps its own open
   * state after that, and has no controlled mode. Defaults to collapsed.
   */
  defaultOpen?: boolean;
}

/**
 * AgentEvent — single event row in the agent timeline.
 *
 * Composition: type icon + label + path + diff stats + status icon + (optional) chevron.
 * Running events show a spinner via motion-safe:animate-spin (respects
 * `prefers-reduced-motion`); failed events flash red.
 *
 * When `collapsible` is true and `event.detail` is provided, the row renders as
 * a native `<button>` for correct keyboard and screen-reader semantics.
 */
const AgentEvent = forwardRef<HTMLDivElement, AgentEventProps>(
  ({ className, event, collapsible, defaultOpen, ...props }, ref) => {
    const t = useLabels();
    const [open, setOpen] = useState(defaultOpen ?? false);
    const TypeIcon = typeIcon[event.type];
    const StatusIcon = statusIcon[event.status];
    const isExpandable = !!(collapsible && event.detail !== undefined && event.detail !== null);

    const handleToggle = () => {
      if (isExpandable) setOpen((v) => !v);
    };

    const headerContent: ReactNode = (
      <>
        <span className="bg-muted text-muted-foreground grid size-7 place-items-center rounded-md">
          <TypeIcon className="size-3.5" aria-hidden="true" />
        </span>
        <span className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-body-sm text-foreground min-w-0 font-medium">{event.label}</span>
            {event.path ? (
              <span
                title={event.path}
                className="text-code-sm text-muted-foreground truncate font-mono"
              >
                {event.path}
              </span>
            ) : null}
            {event.diff ? (
              <span className="text-code-sm min-w-0 font-mono">
                <span className="text-success">+{event.diff.added}</span>{" "}
                <span className="text-destructive">-{event.diff.removed}</span>
              </span>
            ) : null}
          </span>
          {event.timestamp ? (
            <span className="text-label text-muted-foreground font-mono">{event.timestamp}</span>
          ) : null}
        </span>
        <span className="flex items-center gap-1.5">
          <span role="img" aria-label={t(statusLabel[event.status])} className="inline-flex">
            <StatusIcon
              className={cn(
                "size-4",
                statusColor[event.status],
                event.status === "running" && "motion-safe:animate-spin",
              )}
              aria-hidden="true"
            />
          </span>
          {isExpandable ? (
            <ChevronRight
              className={cn(
                "text-muted-foreground size-4 transition-transform",
                open && "rotate-90",
              )}
              aria-hidden="true"
            />
          ) : null}
        </span>
      </>
    );

    return (
      <div
        data-slot="agent-event"
        ref={ref}
        className={cn(
          "rounded-md border border-transparent [overflow-wrap:anywhere]",
          isExpandable && "hover:border-border/40 hover:bg-muted/40",
          className,
        )}
        {...props}
      >
        {isExpandable ? (
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={open}
            className={cn(
              "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 text-left",
              "cursor-pointer rounded-md",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
            )}
          >
            {headerContent}
          </button>
        ) : (
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2">
            {headerContent}
          </div>
        )}
        {isExpandable && open ? (
          <div className="border-border/40 bg-muted/20 text-code-sm text-muted-foreground border-t px-3 py-2 font-mono">
            {event.detail}
          </div>
        ) : null}
      </div>
    );
  },
);
AgentEvent.displayName = "AgentEvent";

export { AgentEvent };
