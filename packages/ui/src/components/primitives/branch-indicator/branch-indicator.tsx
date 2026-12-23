"use client";

import { forwardRef, type HTMLAttributes } from "react";

import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * BranchIndicator — small "×N" pill that shows when a run was retried/branched.
 *
 * Renders `null` when `branchCount < 2` OR when not a positive integer.
 * EC-10 guard: parametrized over [-1, 0, 0.5] in tests.
 */

export interface BranchIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  branchCount: number;
  /** What the pill stands for: its tooltip and its accessible name. Default: "Run branched N times". */
  tooltipText?: string;
  "data-testid"?: string;
}

export const BranchIndicator = forwardRef<HTMLSpanElement, BranchIndicatorProps>(
  ({ branchCount, tooltipText, className, "data-testid": dataTestId, ...rest }, ref) => {
    const t = useLabels();
    if (!Number.isInteger(branchCount) || branchCount < 2) return null;
    const meaning = tooltipText ?? t("branchIndicator.branched", { count: branchCount - 1 });
    return (
      <span
        data-slot="branch-indicator"
        ref={ref}
        className={cn(
          "border-border bg-muted inline-flex items-center rounded-full border",
          "text-muted-foreground px-1.5 py-0.5 text-xs font-medium",
          className,
        )}
        role="img"
        aria-label={meaning}
        title={meaning}
        data-testid={dataTestId ?? "branch-indicator"}
        data-branch-count={branchCount}
        {...rest}
      >
        ×{branchCount}
      </span>
    );
  },
);
BranchIndicator.displayName = "BranchIndicator";
