"use client";

import { TriangleAlert } from "lucide-react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type I18n, useI18n } from "../../../lib/i18n/index.js";

interface ContextWindowBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Tokens currently used in the context window. */
  used: number;
  /** Model's total context capacity (e.g. 200_000, 1_000_000). */
  total: number;
  /** Optional secondary line rendered below the bar (e.g. model name). */
  trailing?: ReactNode;
  /** Title shown above the bar. Defaults to "Context". */
  label?: ReactNode;
  /** Compact mode hides numbers and label; just the bar. */
  compact?: boolean;
  /**
   * Share of the window (0..1) from which the bar shows the warning tone. Defaults to 0.75,
   * the same as `contextPressure` in `loopzero-agents`.
   */
  warnAt?: number;
  /** Share of the window (0..1) from which the bar shows the danger tone. Defaults to 0.9. */
  dangerAt?: number;
  /**
   * Pressure computed by the caller (for example with `contextPressure` from
   * `loopzero-agents`). Wins over warnAt/dangerAt for the tone.
   */
  pressure?: "ok" | "warn" | "critical";
  /** The token count is an estimate; render it with a leading "~". */
  estimated?: boolean;
}

const formatTokens = (n: number, formatNumber: I18n["formatNumber"]) => {
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false };
  if (n >= 1_000_000) return `${formatNumber(n / 1_000_000, oneDecimal)}M`;
  if (n >= 1_000) return `${formatNumber(n / 1_000, oneDecimal)}k`;
  return formatNumber(n);
};

/**
 * ContextWindowBar — shows how much of the model's context window has been
 * consumed. Color transitions: success → warning → destructive past thresholds.
 *
 * Critical for transparency: a user should always be able to glance at this
 * and know if the conversation is about to hit the cap.
 */
const ContextWindowBar = forwardRef<HTMLDivElement, ContextWindowBarProps>(
  (
    {
      className,
      used,
      total,
      trailing,
      label,
      compact,
      warnAt = 0.75,
      dangerAt = 0.9,
      pressure,
      estimated,
      ...props
    },
    ref,
  ) => {
    const { t, formatNumber } = useI18n();
    const known = Number.isFinite(total) && total > 0 && Number.isFinite(used);
    const ratio = known ? Math.max(0, Math.min(1, used / total)) : 0;
    const computed = ratio >= dangerAt ? "destructive" : ratio >= warnAt ? "warning" : "primary";
    const tone = !known
      ? "neutral"
      : pressure
        ? ({ ok: "primary", warn: "warning", critical: "destructive" } as const)[pressure]
        : computed;
    const percent = Math.round(ratio * 100);
    const percentText = formatNumber(percent / 100, { style: "percent" });
    const usedText = `${estimated ? "~" : ""}${formatTokens(used, formatNumber)}`;

    const barColor = {
      neutral: "bg-muted-foreground/40",
      primary: "bg-primary",
      warning: "bg-warning",
      destructive: "bg-destructive",
    }[tone];

    const textColor = {
      neutral: "text-muted-foreground",
      primary: "text-foreground",
      warning: "text-warning",
      destructive: "text-destructive",
    }[tone];

    return (
      <div
        data-slot="context-window-bar"
        ref={ref}
        className={cn("grid grid-cols-[minmax(0,1fr)] gap-1.5 [overflow-wrap:anywhere]", className)}
        {...props}
      >
        {!compact ? (
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="text-label-caps text-muted-foreground min-w-0 font-mono tracking-wider uppercase">
              {label === undefined ? t("contextWindowBar.label") : label}
            </span>
            <span className={cn("text-body-sm min-w-0 font-mono tabular-nums", textColor)}>
              {tone === "warning" || tone === "destructive" ? (
                <span
                  role="img"
                  aria-label={t(
                    tone === "warning"
                      ? "contextWindowBar.fillingUp"
                      : "contextWindowBar.almostFull",
                  )}
                  className="mr-1.5 inline-flex align-[-0.125em]"
                >
                  <TriangleAlert className="size-3.5" aria-hidden="true" />
                </span>
              ) : null}
              {known ? (
                <>
                  {usedText} / {formatTokens(total, formatNumber)}{" "}
                  <span className="text-muted-foreground">({percentText})</span>
                </>
              ) : Number.isFinite(used) ? (
                t("contextWindowBar.ofUnknown", { used: usedText })
              ) : (
                t("contextWindowBar.unknown")
              )}
            </span>
          </div>
        ) : null}
        <div
          className="bg-muted h-1.5 w-full overflow-hidden rounded-full"
          role="progressbar"
          tabIndex={-1}
          aria-valuenow={known ? Math.max(0, Math.min(used, total)) : undefined}
          aria-valuemin={0}
          aria-valuemax={known ? total : undefined}
          aria-label={
            known
              ? t("contextWindowBar.used", { percent: percentText })
              : t("contextWindowBar.unknownSize")
          }
        >
          <div
            className={cn(
              "duration-base ease-out-soft h-full rounded-full transition-[transform,translate,background-color] rtl:[--bar-side:1]",
              barColor,
            )}
            // The position is inline so that an app without the class still shows the right share.
            style={
              {
                "--bar-rest": `${100 - percent}%`,
                translate: "calc(var(--bar-rest) * var(--bar-side, -1))",
              } as CSSProperties
            }
          />
        </div>
        {trailing ? (
          <div className="text-label text-muted-foreground font-mono">{trailing}</div>
        ) : null}
      </div>
    );
  },
);
ContextWindowBar.displayName = "ContextWindowBar";

export { ContextWindowBar };
