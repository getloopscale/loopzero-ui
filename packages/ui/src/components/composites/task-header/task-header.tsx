"use client";

import { ChevronDown } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { TaskStatus } from "../../../types/task.js";
import { Badge } from "../../primitives/badge/index.js";

const statusVariant: Record<
  TaskStatus,
  "default" | "primary" | "warning" | "success" | "destructive"
> = {
  idle: "default",
  permission_required: "warning",
  starting: "primary",
  running: "primary",
  verifying: "primary",
  completed: "success",
  failed: "destructive",
};
const statusDot: Record<TaskStatus, "primary" | "success" | "warning" | "destructive" | "muted"> = {
  idle: "muted",
  permission_required: "warning",
  starting: "primary",
  running: "primary",
  verifying: "primary",
  completed: "success",
  failed: "destructive",
};
const statusLabel = {
  idle: "taskHeader.idle",
  permission_required: "taskHeader.permissionRequired",
  starting: "taskHeader.starting",
  running: "taskHeader.running",
  verifying: "taskHeader.verifying",
  completed: "taskHeader.completed",
  failed: "taskHeader.failed",
} as const satisfies Record<TaskStatus, MessageKey>;

interface TaskHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  status?: TaskStatus;
  /**
   * If provided, a chevron is shown next to the title and clicking it fires this callback.
   * Used as the "expand task metadata" affordance in the Infra shell.
   */
  onToggle?: () => void;
  /** Whether the details behind `onToggle` are open. Turns the chevron and tells screen readers. */
  expanded?: boolean;
  /** Right-side actions (e.g. cancel task, close panel). */
  actions?: ReactNode;
}

/**
 * TaskHeader — title bar for a task pane.
 *
 * Visual: title with chevron + optional status badge with pulse + actions slot. A long title wraps,
 * so the task can always be read in full.
 */
const TaskHeader = forwardRef<HTMLElement, TaskHeaderProps>(
  ({ className, title, status, onToggle, expanded, actions, ...props }, ref) => {
    const t = useLabels();
    return (
      <header
        data-slot="task-header"
        ref={ref}
        className={cn(
          "border-border/40 bg-card flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border px-4 py-3 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-1 basis-40 items-center gap-2">
          <h2 className="font-display text-title-md min-w-0 tracking-tight">{title}</h2>
          {onToggle ? (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              aria-label={t("taskHeader.toggle")}
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring shrink-0 cursor-pointer rounded-md p-1 focus-visible:ring-2 focus-visible:outline-none"
            >
              <ChevronDown
                className={cn("size-4 transition-transform", expanded && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {status ? (
            <Badge variant={statusVariant[status]} className="max-w-full whitespace-normal">
              <Badge.Dot
                tone={statusDot[status]}
                pulse={status === "running" || status === "starting" || status === "verifying"}
              />
              {t(statusLabel[status])}
            </Badge>
          ) : null}
          {actions}
        </div>
      </header>
    );
  },
);
TaskHeader.displayName = "TaskHeader";

export { TaskHeader };
