"use client";

import { CheckCircle2, Circle, CircleDashed, CircleX, Loader2 } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export type PlanNodeStatus = "pending" | "running" | "done" | "skipped" | "failed";

export interface PlanNode {
  id: string;
  label: string;
  status: PlanNodeStatus;
  /** Optional details / sub-explanation. */
  detail?: string;
  /** Sub-nodes (rendered indented). */
  children?: PlanNode[];
}

const STATUS_ICON = {
  pending: CircleDashed,
  running: Loader2,
  done: CheckCircle2,
  skipped: Circle,
  failed: CircleX,
} as const;

const STATUS_COLOR: Record<PlanNodeStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-primary",
  done: "text-success",
  skipped: "text-muted-foreground",
  failed: "text-destructive",
};

const STATUS_LABEL = {
  pending: "steps.pending",
  running: "steps.running",
  done: "steps.done",
  skipped: "steps.skipped",
  failed: "steps.failed",
} as const satisfies Record<PlanNodeStatus, MessageKey>;

const LABEL_STYLE: Record<PlanNodeStatus, string> = {
  pending: "text-foreground",
  running: "text-foreground",
  done: "text-foreground line-through decoration-muted-foreground/40",
  skipped: "text-muted-foreground line-through",
  failed: "text-destructive",
};

interface TaskNodeProps extends HTMLAttributes<HTMLLIElement> {
  node: PlanNode;
  depth?: number;
}

/**
 * TaskNode — single row in a task plan. Renders its own children recursively
 * with increasing indentation.
 */
const TaskNode = forwardRef<HTMLLIElement, TaskNodeProps>(
  ({ className, node, depth = 0, ...props }, ref) => {
    const t = useLabels();
    const Icon = STATUS_ICON[node.status];
    return (
      <li
        data-slot="task-node"
        ref={ref}
        className={cn("grid grid-cols-[minmax(0,1fr)] gap-1 [overflow-wrap:anywhere]", className)}
        style={{ marginLeft: `${depth * 1.25}rem` }}
        {...props}
      >
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-2">
          <Icon
            aria-hidden="true"
            className={cn(
              "mt-0.5 size-3.5 shrink-0",
              STATUS_COLOR[node.status],
              node.status === "running" && "animate-spin",
            )}
          />
          <div className="min-w-0">
            <p className={cn("text-body-sm", LABEL_STYLE[node.status])}>
              <span className="sr-only">{t(STATUS_LABEL[node.status])}: </span>
              {node.label}
            </p>
            {node.detail ? (
              <p className="text-body-sm text-muted-foreground">{node.detail}</p>
            ) : null}
          </div>
        </div>
        {node.children && node.children.length > 0 ? (
          <ul className="border-border/30 grid grid-cols-[minmax(0,1fr)] gap-1 border-l pl-2">
            {node.children.map((child) => (
              // The parent already carries its own indent, so a child adds one step, not `depth` steps.
              <TaskNode
                key={child.id}
                node={child}
                depth={depth + 1}
                style={{ marginLeft: "1.25rem" }}
              />
            ))}
          </ul>
        ) : null}
      </li>
    );
  },
);
TaskNode.displayName = "TaskNode";

interface TaskPlanProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  nodes: PlanNode[];
  /** Header title. Default "Plan". */
  title?: ReactNode;
  /** Summary line shown next to the title (e.g. "3 of 7 done"). */
  summary?: ReactNode;
}

/**
 * TaskPlan — hierarchical task plan, à la Claude "plan mode".
 *
 * The agent emits a structured plan; the user sees each step progress from
 * pending → running → done (or failed/skipped). Children render with one
 * extra indent level and a left border to suggest hierarchy.
 */
const TaskPlan = forwardRef<HTMLElement, TaskPlanProps>(
  ({ className, nodes, title, summary, ...props }, ref) => {
    const t = useLabels();
    const heading = title === undefined ? t("taskPlan.title") : title;
    const total = nodes.length;
    const done = nodes.filter((n) => n.status === "done").length;
    const computedSummary =
      summary ?? (total > 0 ? t("taskPlan.summary", { done, total }) : t("taskPlan.empty"));
    return (
      <section
        data-slot="task-plan"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header
          className={cn(
            "flex flex-wrap items-baseline justify-between gap-x-3",
            total > 0 && "mb-3",
          )}
        >
          {heading ? (
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
          ) : (
            <span />
          )}
          <span className="text-label text-muted-foreground min-w-0 font-mono tabular-nums">
            {computedSummary}
          </span>
        </header>
        {total > 0 ? (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            {nodes.map((node) => (
              <TaskNode key={node.id} node={node} />
            ))}
          </ul>
        ) : null}
      </section>
    );
  },
);
TaskPlan.displayName = "TaskPlan";

export { TaskNode, TaskPlan };
