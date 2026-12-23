"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type I18n, useI18n } from "../../../lib/i18n/index.js";
import { Progress } from "../../primitives/progress/index.js";

/** A metric whose custom text is already written: a server component cannot hand over a function. */
export interface UsageViewMetric {
  label: ReactNode;
  value: number;
  max: number;
  unit?: string;
  text?: string;
}

export interface UsageMeterViewProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Card title (e.g. "Last 30 days", "This billing period"). */
  title?: ReactNode;
  /** Optional right-aligned action slot (e.g. an Upgrade Badge or Button). */
  action?: ReactNode;
  /** Array of metrics to display. Order preserved. */
  metrics: UsageViewMetric[];
  /** When true, show only the bars without label/value text (sparkline mode). */
  compact?: boolean;
}

function formatMetric(metric: UsageViewMetric, formatNumber: I18n["formatNumber"]): string {
  const { value, max, unit, text } = metric;
  if (text !== undefined) return text;
  const plain = (n: number) => formatNumber(n, { useGrouping: false, maximumFractionDigits: 20 });
  return `${plain(value)} / ${plain(max)}${unit ? ` ${unit}` : ""}`;
}

export const UsageMeterView = forwardRef<HTMLDivElement, UsageMeterViewProps>(
  ({ className, title, action, metrics, compact = false, ...props }, ref) => {
    const { t, formatNumber } = useI18n();
    const hasHeader = Boolean(title) || Boolean(action);
    return (
      <div
        data-slot="usage-meter"
        ref={ref}
        className={cn(
          "border-border bg-card grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border p-4 [overflow-wrap:anywhere]",
          compact && "gap-2",
          className,
        )}
        data-loopzero-usage-meter=""
        {...props}
      >
        {hasHeader ? (
          <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            {title ? (
              <span
                className={cn(
                  "text-label-caps text-muted-foreground min-w-0 flex-1 basis-24 font-mono tracking-wider uppercase",
                )}
              >
                {title}
              </span>
            ) : (
              <span />
            )}
            {action ? <div className="max-w-full">{action}</div> : null}
          </header>
        ) : null}

        {metrics.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t("usage.empty")}</p>
        ) : null}
        {metrics.map((metric, idx) => {
          const overQuota = metric.value > metric.max;
          const formatted = formatMetric(metric, formatNumber);
          // Label may be a ReactNode, and an accessible name has to be a string.
          const label = typeof metric.label === "string" ? metric.label : t("usageMeter.metric");
          const name = `${label}: ${formatted}`;
          const intent = overQuota ? "warning" : "default";
          // Each metric needs a stable key. Without a unique id field we
          // synthesize one from label + idx — duplicates resolve via the
          // index suffix.
          const key = `${typeof metric.label === "string" ? metric.label : "metric"}-${idx}`;

          if (compact) {
            return (
              <Progress
                key={key}
                value={metric.value}
                max={metric.max}
                intent={intent}
                aria-label={name}
                title={name}
              />
            );
          }

          return (
            <div key={key} className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
              <div className="text-body-sm flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-muted-foreground min-w-0">{metric.label}</span>
                <span
                  className={cn(
                    "min-w-0 font-mono tabular-nums",
                    overQuota ? "text-warning" : "text-foreground",
                  )}
                >
                  {formatted}
                </span>
              </div>
              <Progress value={metric.value} max={metric.max} intent={intent} aria-label={name} />
            </div>
          );
        })}
      </div>
    );
  },
);
UsageMeterView.displayName = "UsageMeterView";
