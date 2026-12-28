"use client";

import { FoldVertical, X } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { type I18n, useI18n } from "../../../lib/i18n/index.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

interface AutoCompactNoticeProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Optional custom title. Default "Auto-compaction soon". */
  title?: ReactNode;
  /**
   * How many turns until the next auto-compaction. Used to render an inline
   * countdown chip.
   */
  turnsRemaining?: number;
  /** Approx tokens that will be removed/summarized. */
  tokensToCompact?: number;
  /** Compacts now. When it returns a promise, a rejection shows its message in the notice. */
  onCompactNow?: () => void | Promise<void>;
  onDismiss?: () => void;
}

const formatTokens = (n: number, formatNumber: I18n["formatNumber"]) => {
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false };
  if (n >= 1_000_000) return `${formatNumber(n / 1_000_000, oneDecimal)}M`;
  if (n >= 1_000) return `${formatNumber(n / 1_000, oneDecimal)}k`;
  return formatNumber(n);
};

/**
 * AutoCompactNotice — inline banner warning the user that the agent is
 * about to summarize / compact older context. Lets them act early (compact
 * now) or dismiss.
 *
 * Critical for transparency: a user must not be surprised by silent context
 * loss. This component announces it before it happens.
 */
const AutoCompactNotice = forwardRef<HTMLElement, AutoCompactNoticeProps>(
  (
    { className, title, turnsRemaining, tokensToCompact, onCompactNow, onDismiss, ...props },
    ref,
  ) => {
    const { t, formatNumber } = useI18n();
    const compaction = useAsyncAction();
    // T4.1 (MF-4): omit aria-live when nested inside a container live region.
    const inLiveRegion = useInLiveRegion();
    return (
      <aside
        data-slot="auto-compact-notice"
        ref={ref}
        aria-live={inLiveRegion ? undefined : "polite"}
        className={cn(
          "border-warning/40 bg-warning/10 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-xl border px-4 py-3 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <FoldVertical className="text-warning mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="grid gap-1">
          <p className="text-body-sm text-foreground flex flex-wrap items-baseline gap-x-2 gap-y-1 font-medium">
            {title === undefined ? t("autoCompactNotice.title") : title}
            {turnsRemaining !== undefined ? (
              <span className="border-warning/40 bg-card text-label-caps text-warning inline-flex items-center rounded-full border px-2 py-0.5 font-mono tracking-normal tabular-nums">
                {t("autoCompactNotice.turns", { count: turnsRemaining })}
              </span>
            ) : null}
          </p>
          <p className="text-body-sm text-muted-foreground">
            {t("autoCompactNotice.explanation")}
            {tokensToCompact !== undefined
              ? ` ${t("autoCompactNotice.recap", { tokens: formatTokens(tokensToCompact, formatNumber) })}`
              : null}
          </p>
          {onCompactNow ? (
            <button
              type="button"
              aria-disabled={compaction.pending || undefined}
              onClick={() => compaction.run(onCompactNow)}
              className="border-warning/40 bg-card text-warning hover:bg-muted text-body-sm focus-visible:ring-ring mt-1 inline-flex h-8 w-fit cursor-pointer items-center rounded-lg border px-3 font-sans font-medium focus-visible:ring-2 focus-visible:outline-none aria-disabled:cursor-default aria-disabled:opacity-50"
            >
              {compaction.pending
                ? t("autoCompactNotice.compacting")
                : t("autoCompactNotice.compact")}
            </button>
          ) : null}
          {compaction.error !== undefined ? (
            <p role="alert" className="text-body-sm text-destructive">
              {t("autoCompactNotice.failed", { reason: compaction.error })}
            </p>
          ) : null}
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t("autoCompactNotice.dismiss")}
            className="text-warning hover:bg-warning/20 focus-visible:ring-ring grid size-6 cursor-pointer place-items-center rounded-md focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </aside>
    );
  },
);
AutoCompactNotice.displayName = "AutoCompactNotice";

export { AutoCompactNotice };
