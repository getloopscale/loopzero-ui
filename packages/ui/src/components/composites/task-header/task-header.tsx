import { ChevronDown } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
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
const statusLabel: Record<TaskStatus, string> = {
  idle: "Idle",
  permission_required: "Permission required",
  starting: "Starting up",
  running: "Running",
  verifying: "Verifying",
  completed: "Completed",
  failed: "Failed",
};

interface TaskHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  status?: TaskStatus;
  /**
   * If provided, a chevron is shown next to the title and clicking it fires this callback.
   * Used as the "expand task metadata" affordance in the Infra shell.
   */
  onToggle?: () => void;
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
  ({ className, title, status, onToggle, actions, ...props }, ref) => (
    <header
      data-slot="task-header"
      ref={ref}
      className={cn(
        "border-border/40 bg-card flex items-center justify-between gap-3 rounded-xl border px-4 py-3",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="font-display text-title-md min-w-0 tracking-tight break-words">{title}</h2>
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Toggle task details"
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring shrink-0 rounded-md p-1 focus-visible:ring-2 focus-visible:outline-none"
          >
            <ChevronDown className="size-4" />
          </button>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {status ? (
          <Badge variant={statusVariant[status]}>
            <Badge.Dot
              tone={statusDot[status]}
              pulse={status === "running" || status === "starting" || status === "verifying"}
            />
            {statusLabel[status]}
          </Badge>
        ) : null}
        {actions}
      </div>
    </header>
  ),
);
TaskHeader.displayName = "TaskHeader";

export { TaskHeader };
