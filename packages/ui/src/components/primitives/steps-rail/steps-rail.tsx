"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export interface RailStep {
  id: string | number;
  label?: ReactNode;
  /**
   * Visual state: "complete", "current", "pending".
   */
  state?: "complete" | "current" | "pending";
}

const STATE_LABEL = {
  complete: "steps.done",
  current: "steps.running",
  pending: "steps.pending",
} as const satisfies Record<NonNullable<RailStep["state"]>, MessageKey>;

interface StepsRailProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  steps: RailStep[];
  /**
   * Optional label rendered at the top of the rail (e.g. "STEPS").
   */
  title?: ReactNode;
}

/**
 * StepsRail — vertical numbered rail with connecting line.
 *
 * Mirrors the file-organisation wiremock right rail: 5 numbered dots, current
 * highlighted, line connecting them.
 */
const StepsRail = forwardRef<HTMLElement, StepsRailProps>(
  ({ className, steps, title, ...props }, ref) => {
    const t = useLabels();
    return (
      <aside
        data-slot="steps-rail"
        ref={ref}
        className={cn(
          "border-border/40 flex w-14 flex-col items-center gap-6 border-l py-6 [overflow-wrap:anywhere]",
          className,
        )}
        aria-label={t("stepsRail.name")}
        {...props}
      >
        {title ? (
          <span className="text-label-caps text-muted-foreground max-w-full px-1 text-center font-mono tracking-wider uppercase">
            {title}
          </span>
        ) : null}
        {steps.length === 0 ? (
          <p className="text-label text-muted-foreground px-1 text-center">{t("steps.empty")}</p>
        ) : (
          <ol className="before:bg-border/60 relative grid max-w-full place-items-center gap-6 before:absolute before:top-3 before:bottom-3 before:left-1/2 before:w-px before:-translate-x-1/2">
            {steps.map((step, idx) => {
              const state = step.state ?? (idx === 0 ? "current" : "pending");
              return (
                <li key={step.id} className="relative z-10 max-w-full">
                  <span className="sr-only">{t(STATE_LABEL[state])}: </span>
                  <span
                    className={cn(
                      "text-code-sm grid min-h-7 min-w-7 place-items-center rounded-full border-2 text-center font-mono font-semibold",
                      state === "complete" && "border-primary bg-primary text-primary-foreground",
                      state === "current" &&
                        "border-foreground bg-foreground text-background ring-foreground ring-offset-background ring-1 ring-offset-2",
                      state === "pending" && "border-border bg-card text-muted-foreground",
                    )}
                    aria-current={state === "current" ? "step" : undefined}
                  >
                    {step.label ?? idx + 1}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </aside>
    );
  },
);
StepsRail.displayName = "StepsRail";

export { StepsRail };
