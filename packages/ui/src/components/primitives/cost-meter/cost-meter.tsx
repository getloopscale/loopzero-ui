"use client";

import { Coins, TrendingDown, TrendingUp } from "lucide-react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type I18n, useI18n } from "../../../lib/i18n/index.js";

interface CostMeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Current cost in USD. */
  cost: number;
  /** Optional monthly budget; renders progress bar when present. */
  budget?: number;
  /** Optional title (e.g. "This session", "Monthly"). Default "Spend". */
  title?: ReactNode;
  /** Optional delta vs previous period. */
  delta?: { value: number; period: string };
  /** Shows the summary in a single line. */
  compact?: boolean;
}

const formatUsd = (
  n: number,
  formatNumber: I18n["formatNumber"],
  signDisplay: "auto" | "always" = "auto",
) => {
  const size = Math.abs(n);
  const digits = size >= 100 ? 0 : 2;
  // Two decimals would write a cost under a cent as $0.00, which reads as free.
  const underACent = size > 0 && size < 0.01;
  return formatNumber(n, {
    style: "currency",
    currency: "USD",
    ...(underACent
      ? { maximumSignificantDigits: 2 }
      : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    useGrouping: false,
    signDisplay,
  });
};

/**
 * CostMeter — gauge for token spend. Two visuals:
 *   - card: title + big number + optional progress bar + optional delta.
 *   - compact: chip "Coins $4.20" for nav bars.
 */
const CostMeter = forwardRef<HTMLDivElement, CostMeterProps>(
  ({ className, cost, budget, title, delta, compact, ...props }, ref) => {
    const { t, formatNumber } = useI18n();
    if (compact) {
      return (
        <div
          data-slot="cost-meter"
          ref={ref}
          className={cn(
            "border-border bg-card inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1",
            "text-label [overflow-wrap:anywhere]",
            className,
          )}
          {...props}
        >
          <Coins className="text-muted-foreground size-3.5" aria-hidden="true" />
          <span className="text-foreground tabular-nums">{formatUsd(cost, formatNumber)}</span>
          {budget !== undefined ? (
            <span className="text-muted-foreground">/ {formatUsd(budget, formatNumber)}</span>
          ) : null}
        </div>
      );
    }

    // With a budget of zero, any cost is over it.
    const share = budget ? Math.max(0, cost / budget) : budget === 0 && cost > 0 ? 1 : 0;
    const ratio = Math.min(1, share);
    const percent = Math.round(ratio * 100);
    const shareText = formatNumber(Math.round(share * 100) / 100, {
      style: "percent",
      useGrouping: false,
    });
    const overBudget = budget !== undefined && cost > budget;

    return (
      <div
        data-slot="cost-meter"
        ref={ref}
        className={cn(
          "border-border bg-card grid grid-cols-[minmax(0,1fr)] gap-2 rounded-xl border p-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="text-label-caps text-muted-foreground min-w-0 font-mono tracking-wider uppercase">
            {title === undefined ? t("costMeter.title") : title}
          </span>
          {delta ? (
            <span
              className={cn(
                "text-body-sm inline-flex min-w-0 flex-wrap items-center gap-x-1 tabular-nums",
                delta.value >= 0 ? "text-warning" : "text-success",
              )}
            >
              {delta.value >= 0 ? (
                <TrendingUp className="size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <TrendingDown className="size-3.5 shrink-0" aria-hidden="true" />
              )}
              {formatUsd(delta.value, formatNumber, "always")}{" "}
              <span className="text-muted-foreground">{delta.period}</span>
            </span>
          ) : null}
        </header>
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="font-display text-display-md text-foreground leading-none font-semibold tabular-nums">
            {formatUsd(cost, formatNumber)}
          </span>
          {budget !== undefined ? (
            <span className="text-body-sm text-muted-foreground">
              {t("costMeter.ofBudget", { budget: formatUsd(budget, formatNumber) })}
            </span>
          ) : null}
        </div>
        {budget !== undefined ? (
          <div className="grid gap-1">
            <div
              className="bg-muted h-1.5 w-full overflow-hidden rounded-full"
              role="progressbar"
              tabIndex={-1}
              aria-label={t("costMeter.budgetUsed")}
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[transform,translate,background-color] rtl:[--bar-side:1]",
                  overBudget ? "bg-destructive" : ratio > 0.75 ? "bg-warning" : "bg-primary",
                )}
                // The position is inline so that an app without the class still shows the right share.
                style={
                  {
                    "--bar-rest": `${Math.max(0, 100 - percent)}%`,
                    translate: "calc(var(--bar-rest) * var(--bar-side, -1))",
                  } as CSSProperties
                }
              />
            </div>
            <span className="text-label text-muted-foreground tabular-nums">
              {t(overBudget ? "costMeter.overBudget" : "costMeter.withinBudget", {
                percent: shareText,
              })}
            </span>
          </div>
        ) : null}
      </div>
    );
  },
);
CostMeter.displayName = "CostMeter";

export { CostMeter };
