"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  type LucideIcon,
  PauseCircle,
  XCircle,
} from "lucide-react";
import { forwardRef, type HTMLAttributes } from "react";

import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/index.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useInLiveRegion } from "../../../lib/live-region-context.js";

/**
 * RunStatusPill — compact status indicator for Run/Task lifecycle states.
 * Mirrors OpenClaw's `Run status: In progress | Done | Interrupted` pill.
 * Closed enum mirrors SDK `Task` state (D362).
 */

export type RunStatus =
  "queued" | "in_progress" | "finished" | "error" | "cancelled" | "interrupted";

export interface RunStatusPillProps extends Omit<HTMLAttributes<HTMLSpanElement>, "title"> {
  status: RunStatus;
  detail?: string;
  "data-testid"?: string;
}

interface StatusMeta {
  icon: LucideIcon;
  label: MessageKey;
  className: string;
  spin?: boolean;
}

const STATUS_META: Record<RunStatus, StatusMeta> = {
  queued: {
    icon: Clock,
    label: "runStatusPill.queued",
    className: "border-border bg-muted text-muted-foreground",
  },
  in_progress: {
    icon: Loader2,
    label: "runStatusPill.inProgress",
    className: "border-primary/40 bg-card text-primary",
    spin: true,
  },
  finished: {
    icon: CheckCircle2,
    label: "runStatusPill.finished",
    className: "border-success/40 bg-card text-success",
  },
  error: {
    icon: AlertCircle,
    label: "runStatusPill.error",
    className: "border-destructive/40 bg-card text-destructive",
  },
  cancelled: {
    icon: XCircle,
    label: "runStatusPill.cancelled",
    className: "border-border bg-muted text-muted-foreground",
  },
  interrupted: {
    icon: PauseCircle,
    label: "runStatusPill.interrupted",
    className: "border-warning/40 bg-card text-warning",
  },
};

export const RunStatusPill = forwardRef<HTMLSpanElement, RunStatusPillProps>(
  ({ status, detail, className, "data-testid": dataTestId, ...rest }, ref) => {
    const t = useLabels();
    const inLiveRegion = useInLiveRegion();
    const meta = STATUS_META[status];
    const Icon = meta.icon;
    return (
      <span
        data-slot="run-status-pill"
        ref={ref}
        role={inLiveRegion ? undefined : "status"}
        aria-live={inLiveRegion ? undefined : "polite"}
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium [overflow-wrap:anywhere]",
          meta.className,
          className,
        )}
        data-testid={dataTestId ?? "run-status-pill"}
        data-status={status}
        {...rest}
      >
        <Icon className={cn("size-3 shrink-0", meta.spin && "animate-spin")} aria-hidden />
        <span>{t(meta.label)}</span>
        {detail !== undefined && detail.length > 0 && (
          <span
            className="text-muted-foreground min-w-0 shrink-[999]"
            data-testid="run-status-detail"
          >
            {" · "}
            {detail}
          </span>
        )}
      </span>
    );
  },
);
RunStatusPill.displayName = "RunStatusPill";
