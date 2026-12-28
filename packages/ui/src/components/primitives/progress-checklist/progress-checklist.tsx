"use client";

import { Check, CircleDashed, Loader2 } from "lucide-react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { TaskStep, TaskStepStatus } from "../../../types/task.js";

const statusIcon = {
  pending: CircleDashed,
  running: Loader2,
  done: Check,
  skipped: CircleDashed,
} as const;

const statusToneText: Record<TaskStepStatus, string> = {
  pending: "text-muted-foreground",
  running: "font-medium text-foreground",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground line-through",
};

const statusBg: Record<TaskStepStatus, string> = {
  pending: "bg-muted text-muted-foreground",
  running: "bg-primary text-primary-foreground",
  done: "bg-success text-success-foreground",
  skipped: "bg-muted text-muted-foreground",
};

const defaultStatusLabels = {
  pending: "steps.pending",
  running: "steps.running",
  done: "steps.done",
  skipped: "steps.skipped",
} as const satisfies Record<TaskStepStatus, MessageKey>;

interface ProgressChecklistProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  steps: TaskStep[];
  /**
   * If true, shows percentage bar for running steps with `progress`.
   */
  showProgressBars?: boolean;
  /** Status words read by screen readers before each step. Default to the locale's words. */
  statusLabels?: Partial<Record<TaskStepStatus, string>>;
}

/**
 * ProgressChecklist — right-inspector checklist.
 *
 * Visual: vertical list of steps with status dot, label, optional progress bar.
 * The icon carries the status on screen and `statusLabels` carries it for screen readers.
 */
const ProgressChecklist = forwardRef<HTMLDivElement, ProgressChecklistProps>(
  ({ className, title, steps, showProgressBars = true, statusLabels, ...props }, ref) => {
    const t = useLabels();
    return (
      <section
        data-slot="progress-checklist"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        {title ? (
          <header className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{title}</h3>
          </header>
        ) : null}
        {steps.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t("steps.empty")}</p>
        ) : (
          <ol className="grid gap-3">
            {steps.map((step) => {
              const Icon = statusIcon[step.status];
              const percent = Math.round(Math.max(0, Math.min(1, step.progress ?? 0)) * 100);
              return (
                <li
                  key={step.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3"
                  aria-current={step.status === "running" ? "step" : undefined}
                >
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full",
                      statusBg[step.status],
                    )}
                    aria-hidden="true"
                  >
                    <Icon className={cn("size-3.5", step.status === "running" && "animate-spin")} />
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-body-sm", statusToneText[step.status])}>
                      <span className="sr-only">
                        {statusLabels?.[step.status] ?? t(defaultStatusLabels[step.status])}:{" "}
                      </span>
                      {step.label}
                    </p>
                    {showProgressBars &&
                    step.status === "running" &&
                    step.progress !== undefined ? (
                      <div
                        className="bg-muted mt-2 h-1 w-full overflow-hidden rounded-full"
                        role="progressbar"
                        aria-label={step.label}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                      >
                        <div
                          className="bg-primary duration-base ease-out-soft h-full transition-transform rtl:[--bar-side:1]"
                          // The position is inline so that an app without the class still shows the right share.
                          style={
                            {
                              "--bar-rest": `${100 - percent}%`,
                              translate: "calc(var(--bar-rest) * var(--bar-side, -1))",
                            } as CSSProperties
                          }
                        />
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    );
  },
);
ProgressChecklist.displayName = "ProgressChecklist";

export { ProgressChecklist };
