"use client";

import { ChevronDown, ChevronRight, Clock } from "lucide-react";
import type { HTMLAttributes } from "react";
import { forwardRef, useState } from "react";
import { cn } from "../../../lib/cn.js";

interface WorkLogProps extends HTMLAttributes<HTMLDivElement> {
  /** Human-formatted elapsed label, e.g. "2m 30s". Display-only. */
  workedFor: string;
  /** Ordered work steps revealed when expanded. */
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
    const [open, setOpen] = useState(defaultOpen);
    return (
      <div data-slot="work-log" ref={ref} className={className} {...props}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs transition-colors"
        >
          <Clock className="size-3.5" aria-hidden />
          Worked for {workedFor}
          {open ? (
            <ChevronDown className="size-3.5" aria-hidden />
          ) : (
            <ChevronRight className="size-3.5" aria-hidden />
          )}
        </button>
        {open ? (
          <ul className={cn("border-border/40 mt-2 space-y-1 border-l pl-3")}>
            {steps.map((step) => (
              <li key={step} className="text-muted-foreground text-xs">
                {step}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  },
);
WorkLog.displayName = "WorkLog";

export type { WorkLogProps };
export { WorkLog };
