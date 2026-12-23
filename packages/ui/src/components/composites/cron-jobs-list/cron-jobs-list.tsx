import { Plus } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type CronJob, CronJobCard } from "../../primitives/cron-job-card/index.js";

interface CronJobsListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  jobs: CronJob[];
  title?: ReactNode;
  onAdd?: () => void;
  onRunNow?: (id: string) => void;
  onToggle?: (id: string, enabled: boolean) => void;
  onRemove?: (id: string) => void;
}

/**
 * CronJobsList — grid of CronJobCards with a sticky "new job" action.
 */
const CronJobsList = forwardRef<HTMLDivElement, CronJobsListProps>(
  (
    { className, jobs, title = "Scheduled jobs", onAdd, onRunNow, onToggle, onRemove, ...props },
    ref,
  ) => (
    <section
      data-slot="cron-jobs-list"
      ref={ref}
      className={cn("grid gap-3", className)}
      aria-label="Scheduled agent jobs"
      {...props}
    >
      <header className="flex items-baseline justify-between">
        {title ? <h3 className="font-display text-title-md tracking-tight">{title}</h3> : <span />}
        <div className="flex items-center gap-3">
          <span className="text-label text-muted-foreground font-mono">
            {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
          </span>
          {onAdd ? (
            <button
              type="button"
              onClick={onAdd}
              className="bg-primary text-label text-primary-foreground hover:shadow-glow focus-visible:ring-ring inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-sans focus-visible:ring-2 focus-visible:outline-none"
            >
              <Plus className="size-3.5" /> New job
            </button>
          ) : null}
        </div>
      </header>
      {jobs.length === 0 ? (
        <p className="border-border/60 bg-muted/30 text-body-sm text-muted-foreground rounded-xl border border-dashed px-4 py-8 text-center font-sans">
          No scheduled jobs yet.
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
  ),
);
CronJobsList.displayName = "CronJobsList";

export { CronJobsList };
