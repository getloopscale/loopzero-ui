"use client";

import { Check, ChevronRight, Clock, Loader2, Minus, X } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { SCROLL_REGION_FOCUS, scrollRegion } from "../../../lib/scroll-region.js";
import type { IconComponent } from "../../../lib/types.js";

/**
 * ToolCallCard — single agent tool invocation rendered inside the stream.
 *
 * Visual: row with tool icon + tool name + target/command (mono) + status +
 * optional chevron. Expandable: when `output` is provided a button opens a
 * region that holds the stdout/stderr/result block and scrolls on its own.
 *
 * Distinct from `AgentEvent` in the existing AgentTimeline by being a
 * stand-alone card that lives inside an AgentStream alongside chat messages.
 */

export type ToolCallStatus = "running" | "success" | "failed" | "queued" | "skipped";

const STATUS_ICON: Record<ToolCallStatus, ReactNode> = {
  running: <Loader2 className="text-primary size-3.5 animate-spin" aria-hidden="true" />,
  success: <Check className="text-success size-3.5" aria-hidden="true" />,
  failed: <X className="text-destructive size-3.5" aria-hidden="true" />,
  queued: <Clock className="text-warning size-3.5" aria-hidden="true" />,
  skipped: <Minus className="text-muted-foreground size-3.5" aria-hidden="true" />,
};

const STATUS_LABEL = {
  running: "toolCallCard.status.running",
  success: "toolCallCard.status.success",
  failed: "toolCallCard.status.failed",
  queued: "toolCallCard.status.queued",
  skipped: "toolCallCard.status.skipped",
} as const satisfies Record<ToolCallStatus, MessageKey>;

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
  const t = useLabels();
  const [open, setOpen] = useState(defaultExpanded);
  const expandable = !!output;
  const toolName = typeof tool === "string" ? tool : undefined;
  const statusLabel = t(STATUS_LABEL[status]);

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
            aria-label={
              toolName === undefined
                ? t(open ? "toolCallCard.collapseDetails" : "toolCallCard.expandDetails")
                : t(open ? "toolCallCard.collapse" : "toolCallCard.expand", { tool: toolName })
            }
            className="text-muted-foreground hover:bg-muted/30 focus-visible:ring-ring -m-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md p-1 focus-visible:ring-2 focus-visible:outline-none"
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
        <span
          className="text-code-sm text-foreground max-w-[50%] shrink-0 truncate font-mono font-medium"
          title={toolName}
        >
          {tool}
        </span>
        {target ? (
          <span
            className="text-code-sm text-muted-foreground min-w-0 truncate font-mono"
            title={typeof target === "string" ? target : undefined}
          >
            {target}
          </span>
        ) : null}
        <span
          role="img"
          aria-label={statusLabel}
          title={statusLabel}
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
        <div
          {...scrollRegion(t("toolCallCard.output"))}
          className={cn(
            SCROLL_REGION_FOCUS,
            "border-border/40 bg-muted/20 text-code-sm overflow-x-auto border-t px-3 py-2 font-mono",
          )}
        >
          {output}
        </div>
      ) : null}
    </article>
  );
}
