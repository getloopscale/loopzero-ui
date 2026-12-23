"use client";

import { ChevronRight, Clock } from "lucide-react";
import type { HTMLAttributes } from "react";
import { forwardRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

interface WorkLogProps extends HTMLAttributes<HTMLDivElement> {
  /** Human-formatted elapsed label, e.g. "2m 30s". Display-only. */
  workedFor: string;
  /** Ordered work steps revealed when expanded. Without any, the row is plain text. */
  steps: string[];
  /** Start expanded. Defaults to collapsed. */
  defaultOpen?: boolean;
}

/**
 * WorkLog — a collapsible "Worked for {duration}" summary that reveals the ordered
 * steps an agent took. Mirrors the code-assistant work-log row: a dim toggle with a
 * clock + elapsed label + chevron, expanding to a left-ruled list of steps.
 *
 * Presentational: it holds only open/closed state; `workedFor` is formatted by the caller.
 */
const WorkLog = forwardRef<HTMLDivElement, WorkLogProps>(
  ({ className, workedFor, steps, defaultOpen = false, ...props }, ref) => {
    const t = useLabels();
    const [open, setOpen] = useState(defaultOpen);
    const label = (
      <>
        <Clock className="size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0 [overflow-wrap:anywhere]">
          {t("workLog.workedFor", { duration: workedFor })}
        </span>
      </>
    );
    return (
      <div data-slot="work-log" ref={ref} className={className} {...props}>
        {steps.length > 0 ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex min-h-6 max-w-full cursor-pointer items-center gap-1 rounded-sm text-left text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            {label}
            <ChevronRight
              className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-90")}
              aria-hidden
            />
          </button>
        ) : (
          <p className="text-muted-foreground flex min-h-6 items-center gap-1 text-xs">{label}</p>
        )}
        {open && steps.length > 0 ? (
          <ol className="border-border/40 mt-2 space-y-1 border-l pl-3">
            {steps.map((step, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: two steps may carry the same text
              <li key={index} className="text-muted-foreground text-xs [overflow-wrap:anywhere]">
                {step}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    );
  },
);
WorkLog.displayName = "WorkLog";

export type { WorkLogProps };
export { WorkLog };
