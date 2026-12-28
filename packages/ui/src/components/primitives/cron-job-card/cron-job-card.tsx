"use client";

import { Clock, Pause, Play, Power, Trash2 } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

export type CronJobStatus = "idle" | "running" | "failed" | "disabled";

export interface CronJob {
  id: string;
  /** Human-readable job name. */
  name: string;
  /** Cron expression — e.g. every 4 hours. */
  schedule: string;
  /** What gets run (prompt or command). */
  prompt: string;
  status: CronJobStatus;
  /** ISO/string timestamp of last run. */
  lastRun?: string;
  /** ISO/string timestamp of next run. */
  nextRun?: string;
  /** Optional last-run result line. */
  lastResult?: ReactNode;
}

interface CronJobCardProps extends Omit<HTMLAttributes<HTMLElement>, "onToggle"> {
  job: CronJob;
  onRunNow?: (id: string) => void | Promise<void>;
  onToggle?: (id: string, enabled: boolean) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
}

const STATUS_CONFIG: Record<CronJobStatus, { label: MessageKey; class: string }> = {
  idle: { label: "cronJobCard.idle", class: "border-success/40 bg-card text-success" },
  running: { label: "cronJobCard.running", class: "border-primary/40 bg-card text-primary" },
  failed: { label: "cronJobCard.failed", class: "border-destructive/40 bg-card text-destructive" },
  disabled: {
    label: "cronJobCard.disabled",
    class: "border-border bg-muted text-muted-foreground",
  },
};

/**
 * CronJobCard — one scheduled agent job. Shows cron expression, prompt,
 * status, last/next run. Inline actions: run now, pause, delete.
 */
const CronJobCard = forwardRef<HTMLElement, CronJobCardProps>(
  ({ className, job, onRunNow, onToggle, onRemove, ...props }, ref) => {
    const t = useLabels();
    const nameId = useId();
    const { pending, error, run } = useAsyncAction();
    const cfg = STATUS_CONFIG[job.status];
    const enabled = job.status !== "disabled";
    return (
      <article
        data-slot="cron-job-card"
        ref={ref}
        className={cn(
          "border-border bg-card grid grid-cols-1 content-start gap-3 rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="min-w-0 grow basis-40">
            <h4
              id={nameId}
              className={cn(
                "font-display text-title-md tracking-tight",
                enabled ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {job.name}
            </h4>
            <p className="text-code-sm text-muted-foreground mt-0.5 inline-flex items-center gap-2 font-mono">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" /> {job.schedule}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5",
              "text-label-caps font-mono tracking-normal",
              cfg.class,
            )}
          >
            {job.status === "running" ? (
              <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-current" />
            ) : null}
            {t(cfg.label)}
          </span>
        </header>

        <p className="text-body-sm text-foreground line-clamp-2" title={job.prompt}>
          {job.prompt}
        </p>

        <div className="text-label text-muted-foreground grid grid-cols-2 gap-3">
          <span>
            {t("cronJobCard.last")}{" "}
            <span className="text-foreground">{job.lastRun ?? t("cronJobCard.never")}</span>
          </span>
          {job.nextRun ? (
            <span>
              {t("cronJobCard.next")} <span className="text-foreground">{job.nextRun}</span>
            </span>
          ) : null}
        </div>

        {job.lastResult ? (
          <p
            className={cn(
              "text-body-sm",
              job.status === "failed" ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {job.lastResult}
          </p>
        ) : null}

        {error ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("cardAction.failed", { reason: error })}
          </p>
        ) : null}

        {onRunNow || onToggle || onRemove ? (
          <footer className="flex flex-wrap items-center justify-end gap-1.5">
            {onRunNow ? (
              <button
                type="button"
                onClick={() => run(() => onRunNow(job.id))}
                aria-describedby={nameId}
                aria-disabled={pending || undefined}
                className="border-border bg-card text-label hover:bg-muted focus-visible:ring-ring inline-flex min-h-7 items-center gap-1.5 rounded-md border px-2.5 py-0.5 focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
              >
                <Play className="size-3.5 shrink-0" aria-hidden="true" /> {t("cronJobCard.runNow")}
              </button>
            ) : null}
            {onToggle ? (
              <button
                type="button"
                onClick={() => run(() => onToggle(job.id, !enabled))}
                aria-describedby={nameId}
                aria-disabled={pending || undefined}
                className="border-border bg-card text-label hover:bg-muted focus-visible:ring-ring inline-flex min-h-7 items-center gap-1.5 rounded-md border px-2.5 py-0.5 focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
              >
                {enabled ? (
                  <Pause className="size-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Power className="size-3.5 shrink-0" aria-hidden="true" />
                )}
                {t(enabled ? "cronJobCard.pause" : "cronJobCard.enable")}
              </button>
            ) : null}
            {onRemove ? (
              <button
                type="button"
                onClick={() => run(() => onRemove(job.id))}
                aria-disabled={pending || undefined}
                aria-label={t("cronJobCard.remove", { name: job.name })}
                className="text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:ring-ring inline-grid size-7 shrink-0 place-items-center rounded-md focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </footer>
        ) : null}
      </article>
    );
  },
);
CronJobCard.displayName = "CronJobCard";

export { CronJobCard };
