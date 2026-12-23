"use client";

import { forwardRef, type HTMLAttributes } from "react";

import { cn } from "../../../lib/cn.js";
import { type I18n, type MessageKey, useI18n } from "../../../lib/i18n/index.js";

/**
 * GatewayStatusIndicator — live connection-status dot for a gateway/server.
 *
 * Each status has its own dot shape next to its color: round, square, diamond, and round with a halo.
 *
 * Variants:
 *   - compact  : dot only, with the status as a tooltip (sidebar footer use)
 *   - labeled  : dot + label + optional latency text
 *
 * `reconnecting` state animates with `animate-pulse` and respects
 * `prefers-reduced-motion` automatically (Tailwind defaults).
 */

export type GatewayStatus = "online" | "offline" | "degraded" | "reconnecting";

export interface GatewayStatusIndicatorProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "title"> {
  status: GatewayStatus;
  latencyMs?: number;
  variant?: "compact" | "labeled";
  "data-testid"?: string;
}

const STATUS_META: Record<GatewayStatus, { dot: string; label: MessageKey; aria: MessageKey }> = {
  online: {
    dot: "rounded-full bg-status-online",
    label: "gatewayStatus.online",
    aria: "gatewayStatus.onlineName",
  },
  offline: {
    dot: "rounded-none bg-status-offline",
    label: "gatewayStatus.offline",
    aria: "gatewayStatus.offlineName",
  },
  degraded: {
    dot: "rotate-45 rounded-none bg-status-degraded",
    label: "gatewayStatus.degraded",
    aria: "gatewayStatus.degradedName",
  },
  reconnecting: {
    dot: "rounded-full bg-status-info outline-1 outline-offset-1 outline-status-info",
    label: "gatewayStatus.reconnecting",
    aria: "gatewayStatus.reconnectingName",
  },
};

function formatLatency(ms: number | undefined, formatNumber: I18n["formatNumber"]): string | null {
  if (ms === undefined) return null;
  if (!Number.isFinite(ms) || ms < 0) return null;
  if (ms < 1) return "<1ms";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${formatNumber(ms / 1000, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false })}s`;
}

export const GatewayStatusIndicator = forwardRef<HTMLSpanElement, GatewayStatusIndicatorProps>(
  (
    { status, latencyMs, variant = "labeled", className, "data-testid": dataTestId, ...rest },
    ref,
  ) => {
    const { t, formatNumber } = useI18n();
    const meta = STATUS_META[status];
    const latency = formatLatency(latencyMs, formatNumber);
    const name =
      latency === null
        ? t(meta.aria)
        : t("gatewayStatus.withLatency", { status: t(meta.aria), latency });
    return (
      <span
        data-slot="gateway-status-indicator"
        ref={ref}
        role="img"
        aria-label={name}
        title={variant === "compact" ? name : undefined}
        className={cn(
          "inline-flex max-w-full items-center gap-2 text-xs font-medium [overflow-wrap:anywhere]",
          className,
        )}
        data-testid={dataTestId ?? "gateway-status-indicator"}
        data-status={status}
        {...rest}
      >
        <span
          className={cn(
            "inline-block size-2 shrink-0",
            meta.dot,
            status === "reconnecting" && "animate-pulse",
          )}
          aria-hidden
        />
        {variant === "labeled" && (
          <span className="text-foreground min-w-0">
            {t(meta.label)}
            {latency !== null && (
              <span className="text-muted-foreground ml-1" data-testid="gateway-latency">
                {latency}
              </span>
            )}
          </span>
        )}
      </span>
    );
  },
);
GatewayStatusIndicator.displayName = "GatewayStatusIndicator";
