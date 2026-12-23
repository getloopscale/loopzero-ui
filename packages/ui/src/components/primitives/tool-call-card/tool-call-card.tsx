"use client";

import { Check, ChevronRight, Loader2, X } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";

/**
 * ToolCallCard — single agent tool invocation rendered inside the stream.
 *
 * Visual: row with tool icon + tool name + target/command (mono) + status +
 * optional chevron. Expandable: when `output` is provided the row becomes a
 * `<details>` whose body renders the stdout/stderr/result block.
 *
 * Distinct from `AgentEvent` in the existing AgentTimeline by being a
 * stand-alone card that lives inside an AgentStream alongside chat messages.
 */

export type ToolCallStatus = "running" | "success" | "failed" | "queued" | "skipped";

const STATUS_ICON: Record<ToolCallStatus, ReactNode> = {
  running: <Loader2 className="text-primary size-3.5 animate-spin" aria-hidden="true" />,
  success: <Check className="text-success size-3.5" aria-hidden="true" />,
  failed: <X className="text-destructive size-3.5" aria-hidden="true" />,
  queued: <span className="bg-warning size-2 rounded-full" aria-hidden="true" />,
  skipped: <span className="bg-muted-foreground size-2 rounded-full" aria-hidden="true" />,
};

const STATUS_LABEL: Record<ToolCallStatus, string> = {
  running: "Running",
  success: "Completed",
  failed: "Failed",
  queued: "Queued",
  skipped: "Skipped",
};

interface ToolCallCardProps extends HTMLAttributes<HTMLElement> {
  /** Tool name (matches LoopCode / Claude Code tool registry: Bash, Edit, Read, …). */
  tool: ReactNode;
  /** Optional icon for the tool. */
  icon?: IconComponent;
  /** Target / command shown in monospace next to the tool name. */
  target?: ReactNode;
  status: ToolCallStatus;
  /** Optional stdout/stderr/result body. When present, the card becomes expandable. */
  output?: ReactNode;
  /** Default expanded state. Default: false (collapsed). */
  defaultExpanded?: boolean;
  /** Timestamp shown on the right. */
  timestamp?: ReactNode;
}

export function ToolCallCard({
  className,
  tool,
  icon: Icon,
  target,
  status,
  output,
  defaultExpanded = false,
  timestamp,
  ...props
}: ToolCallCardProps) {
  const [open, setOpen] = useState(defaultExpanded);
  const expandable = !!output;

  return (
    <article
      data-slot="tool-call-card"
      className={cn(
        "border-border/40 bg-card/40 text-card-foreground overflow-hidden rounded-lg border",
        className,
      )}
      {...props}
    >
      {/* T5.4: <header role="button"> previously failed axe's
       * aria-prohibited-attr + semantic-landmark guidance. Replaced by
       * <div> for the layout container and a separate <button> for the
       * expand affordance (when expandable). Status icon span now carries
       * role="img" to make aria-label valid. */}
      <div className={cn("flex items-center gap-2 px-3 py-2")}>
        {expandable ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? `Collapse ${tool} details` : `Expand ${tool} details`}
            className="text-muted-foreground hover:bg-muted/30 focus-visible:ring-ring -m-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md p-1 focus-visible:ring-2 focus-visible:outline-none"
          >
            <ChevronRight
              className={cn("duration-base size-3.5 transition-transform", open && "rotate-90")}
              aria-hidden="true"
            />
          </button>
        ) : null}
        {Icon ? (
          <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        ) : null}
        <span className="text-code-sm text-foreground shrink-0 font-mono font-medium">{tool}</span>
        {target ? (
          <span className="text-code-sm text-muted-foreground truncate font-mono">{target}</span>
        ) : null}
        <span
          role="img"
          aria-label={STATUS_LABEL[status]}
          className="ml-auto inline-flex shrink-0 items-center gap-1.5"
        >
          {STATUS_ICON[status]}
        </span>
        {timestamp ? (
          <span className="text-label text-muted-foreground shrink-0 font-mono tabular-nums">
            {timestamp}
          </span>
        ) : null}
      </div>
      {expandable && open ? (
        <div className="border-border/40 bg-muted/20 text-code-sm border-t px-3 py-2 font-mono">
          {output}
        </div>
      ) : null}
    </article>
  );
}
