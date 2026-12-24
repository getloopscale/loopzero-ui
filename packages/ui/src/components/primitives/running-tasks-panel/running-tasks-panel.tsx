"use client";

import { Bot, CheckCircle2, Loader2, Terminal, XCircle } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export type TaskSource = "agent" | "bash" | "tool";
export type RunningTaskStatus = "running" | "completed" | "failed";

export interface RunningTaskItem {
  id: string;
  label: ReactNode;
  source: TaskSource;
  status: RunningTaskStatus;
}

interface RunningTasksPanelProps extends HTMLAttributes<HTMLElement> {
  tasks: RunningTaskItem[];
}

const sourceIcon = {
  agent: Bot,
  bash: Terminal,
  tool: Bot,
} as const;
const sourceLabel = {
  agent: "runningTasksPanel.agent",
  bash: "runningTasksPanel.bash",
  tool: "runningTasksPanel.tool",
} as const satisfies Record<TaskSource, MessageKey>;
const statusIcon = {
  running: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
} as const;
const statusLabel = {
  running: "runningTasksPanel.statusRunning",
  completed: "runningTasksPanel.statusCompleted",
  failed: "runningTasksPanel.statusFailed",
} as const satisfies Record<RunningTaskStatus, MessageKey>;
const statusClass: Record<RunningTaskStatus, string> = {
  running: "text-primary animate-spin",
  completed: "text-success",
  failed: "text-destructive",
};

/**
 * RunningTasksPanel — split list of Running vs Completed tasks.
 *
 * Used in the Code workspace right rail to give operational visibility into
 * what the agent is executing (foreground/background) vs what already finished.
 */
const RunningTasksPanel = forwardRef<HTMLElement, RunningTasksPanelProps>(
  ({ className, tasks, ...props }, ref) => {
    const t = useLabels();
    const running = tasks.filter((task) => task.status === "running");
    const completed = tasks.filter((task) => task.status !== "running");
    return (
      <section
        data-slot="running-tasks-panel"
        ref={ref}
        className={cn(
          "border-border bg-card text-card-foreground rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <Group
          title={t("runningTasksPanel.running")}
          empty={t("runningTasksPanel.empty")}
          items={running}
        />
        {completed.length > 0 ? (
          <div className="mt-4">
            <Group title={t("runningTasksPanel.completed")} items={completed} />
          </div>
        ) : null}
      </section>
    );
  },
);
RunningTasksPanel.displayName = "RunningTasksPanel";

function Group({
  title,
  empty,
  items,
}: {
  title: string;
  empty?: ReactNode;
  items: RunningTaskItem[];
}) {
  const t = useLabels();
  return (
    <div>
      <h4 className="text-label-caps text-muted-foreground mb-2 font-mono tracking-wider uppercase">
        {title}
      </h4>
      {items.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
          {items.map((task) => {
            const SourceIcon = sourceIcon[task.source];
            const StatusIcon = statusIcon[task.status];
            return (
              <li
                key={task.id}
                className="text-body-sm flex items-center gap-2 rounded-md px-2 py-1.5"
              >
                <span
                  role="img"
                  aria-label={t(statusLabel[task.status])}
                  className="inline-flex shrink-0"
                >
                  <StatusIcon
                    className={cn("size-3.5", statusClass[task.status])}
                    aria-hidden="true"
                  />
                </span>
                <SourceIcon
                  className="text-muted-foreground size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">{task.label}</span>
                <span className="text-label text-muted-foreground max-w-2/5 text-right font-mono uppercase">
                  {t(sourceLabel[task.source])}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { RunningTasksPanel };
