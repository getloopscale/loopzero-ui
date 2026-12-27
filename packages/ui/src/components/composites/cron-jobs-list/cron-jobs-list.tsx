"use client";

import { Plus } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { type CronJob, CronJobCard } from "../../primitives/cron-job-card/index.js";

interface CronJobsListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  jobs: CronJob[];
  /** Heading of the list. `null` hides it. @default "Scheduled jobs" */
  title?: ReactNode;
  onAdd?: () => void;
  onRunNow?: (id: string) => void | Promise<void>;
  onToggle?: (id: string, enabled: boolean) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
}

/**
 * CronJobsList — grid of CronJobCards with a sticky "new job" action.
 */
const CronJobsList = forwardRef<HTMLDivElement, CronJobsListProps>(
  ({ className, jobs, title, onAdd, onRunNow, onToggle, onRemove, ...props }, ref) => {
    const t = useLabels();
    const heading = title === undefined ? t("cronJobsList.title") : title;
    return (
      <section
        data-slot="cron-jobs-list"
        ref={ref}
        className={cn("grid grid-cols-1 gap-3 [overflow-wrap:anywhere]", className)}
        aria-label={t("cronJobsList.name")}
        {...props}
      >
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {heading ? (
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3">
            {jobs.length > 0 ? (
              <span className="text-label text-muted-foreground font-mono">
                {t("cronJobsList.count", { count: jobs.length })}
              </span>
            ) : null}
            {onAdd ? (
              <button
                type="button"
                onClick={onAdd}
                className="bg-foreground text-label text-background hover:bg-foreground/90 focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-6 items-center gap-1 rounded-md px-2.5 py-1 font-sans focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <Plus className="size-3.5 shrink-0" aria-hidden="true" /> {t("cronJobsList.add")}
              </button>
            ) : null}
          </div>
        </header>
        {jobs.length === 0 ? (
          <p className="border-border/60 bg-muted/30 text-body-sm text-muted-foreground rounded-xl border border-dashed px-4 py-8 text-center font-sans">
            {t("cronJobsList.empty")}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {jobs.map((job) => (
              <CronJobCard
                key={job.id}
                job={job}
                {...(onRunNow ? { onRunNow } : {})}
                {...(onToggle ? { onToggle } : {})}
                {...(onRemove ? { onRemove } : {})}
              />
            ))}
          </div>
        )}
      </section>
    );
  },
);
CronJobsList.displayName = "CronJobsList";

export { CronJobsList };
