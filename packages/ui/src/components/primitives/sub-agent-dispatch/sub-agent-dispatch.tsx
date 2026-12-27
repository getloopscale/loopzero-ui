"use client";

import { Bot, CornerDownRight, Loader2 } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

export type SubAgentState = "spawning" | "running" | "completed" | "failed" | "cancelled";

export interface SubAgentRun {
  id: string;
  /** Profile name (matches AgentProfile.name). */
  agent: string;
  /** Short task description given to the sub-agent. */
  task: string;
  state: SubAgentState;
  /** Optional duration label. */
  duration?: string;
  /** Optional last status line (preview of the latest event). */
  lastEvent?: string;
  /** Optional result summary (one-liner). */
  result?: ReactNode;
}

interface SubAgentDispatchProps extends HTMLAttributes<HTMLElement> {
  run: SubAgentRun;
  /**
   * When provided, renders a cancel button while the run is in flight. When it returns a promise,
   * a rejection shows its message next to the button.
   */
  onCancel?: (id: string) => void | Promise<void>;
}

const STATE_CONFIG: Record<SubAgentState, { label: MessageKey; class: string }> = {
  spawning: {
    label: "subAgentDispatch.spawning",
    class: "border-primary/40 bg-card text-primary",
  },
  running: { label: "subAgentDispatch.running", class: "border-primary/40 bg-card text-primary" },
  completed: {
    label: "subAgentDispatch.completed",
    class: "border-success/40 bg-card text-success",
  },
  failed: {
    label: "subAgentDispatch.failed",
    class: "border-destructive/40 bg-card text-destructive",
  },
  cancelled: {
    label: "subAgentDispatch.cancelled",
    class: "border-border/40 bg-muted text-muted-foreground",
  },
};

/**
 * SubAgentDispatch — visualization for a Task() / sub-agent invocation.
 *
 * Shows the agent name, the task summary, current state, an inline event
 * preview, and an optional result. Use inside the agent timeline to make
 * delegation visible.
 */
const SubAgentDispatch = forwardRef<HTMLElement, SubAgentDispatchProps>(
  ({ className, run, onCancel, ...props }, ref) => {
    const t = useLabels();
    const cancellation = useAsyncAction();
    const cfg = STATE_CONFIG[run.state];
    const isLive = run.state === "spawning" || run.state === "running";
    return (
      <article
        data-slot="sub-agent-dispatch"
        ref={ref}
        className={cn(
          "border-border bg-card grid grid-cols-[minmax(0,1fr)] gap-2 rounded-lg border px-4 py-3 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-x-2">
            <CornerDownRight
              className="text-muted-foreground size-3.5 shrink-0"
              aria-hidden="true"
            />
            <Bot className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            <span className="text-code-sm text-foreground min-w-0 font-mono font-medium">
              {t("subAgentDispatch.dispatch")}
            </span>
            <span className="text-code-sm text-foreground min-w-0 font-mono">{run.agent}</span>
            {run.duration ? (
              <span className="text-label text-muted-foreground min-w-0 font-mono tabular-nums">
                {run.duration}
              </span>
            ) : null}
          </div>
          <span
            className={cn(
              "inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-0.5",
              "text-label font-mono tracking-wider uppercase",
              cfg.class,
            )}
          >
            {isLive ? (
              <Loader2 className="size-3 shrink-0 animate-spin" aria-hidden="true" />
            ) : null}
            {t(cfg.label)}
          </span>
        </header>

        <p className="text-body-sm text-foreground">
          <span className="text-label-caps text-muted-foreground mr-2 font-mono tracking-wider uppercase">
            {t("subAgentDispatch.task")}
          </span>
          {run.task}
        </p>

        {run.lastEvent ? (
          <p
            title={run.lastEvent}
            className="text-code-sm text-muted-foreground truncate font-mono"
          >
            <span aria-hidden="true">›</span> {run.lastEvent}
          </p>
        ) : null}

        {run.result ? (
          <p className="bg-muted/40 text-body-sm text-foreground rounded-md px-3 py-2">
            <span className="text-label-caps text-muted-foreground mr-2 font-mono tracking-wider uppercase">
              {t("subAgentDispatch.result")}
            </span>
            {run.result}
          </p>
        ) : null}

        {isLive && onCancel ? (
          <footer className="flex flex-wrap items-center justify-end gap-2">
            {cancellation.error !== undefined ? (
              <p role="alert" className="text-body-sm text-destructive min-w-0 flex-1">
                {t("subAgentDispatch.cancelFailed", { reason: cancellation.error })}
              </p>
            ) : null}
            <button
              type="button"
              aria-disabled={cancellation.pending || undefined}
              onClick={() => cancellation.run(() => onCancel(run.id))}
              className="border-border bg-card text-muted-foreground hover:bg-muted hover:text-destructive text-body-sm focus-visible:ring-ring inline-flex h-8 w-fit cursor-pointer items-center rounded-lg border px-3 font-sans font-medium focus-visible:ring-2 focus-visible:outline-none aria-disabled:cursor-default aria-disabled:opacity-50"
            >
              {cancellation.pending
                ? t("subAgentDispatch.cancelling")
                : t("subAgentDispatch.cancel")}
            </button>
          </footer>
        ) : null}
      </article>
    );
  },
);
SubAgentDispatch.displayName = "SubAgentDispatch";

export { SubAgentDispatch };
