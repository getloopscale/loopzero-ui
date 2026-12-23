"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, Lock, ShieldCheck } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { StillFace } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import { Button } from "../../primitives/button/index.js";

const cardVariants = cva(
  "border-border duration-base ease-out-soft grid w-full grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border p-4 transition-colors",
  {
    variants: {
      severity: {
        info: "border-info/40 bg-info/5",
        warning: "border-warning/40 bg-warning/5",
        destructive: "border-destructive/40 bg-destructive/5",
      },
    },
    defaultVariants: { severity: "warning" },
  },
);

const ICON_FOR_SEVERITY: Record<NonNullable<ApprovalSeverity>, IconComponent> = {
  info: ShieldCheck,
  warning: AlertTriangle,
  destructive: Lock,
};

const ICON_TONE: Record<NonNullable<ApprovalSeverity>, string> = {
  info: "text-info",
  warning: "text-warning",
  destructive: "text-destructive",
};

export type ApprovalSeverity = NonNullable<VariantProps<typeof cardVariants>["severity"]>;

export interface ApprovalCardViewProps
  extends Omit<HTMLAttributes<HTMLElement>, "title">,
    VariantProps<typeof cardVariants> {
  /** Short headline ("Run destructive command?"). */
  title: ReactNode;
  /** What is being requested (command, file path, tool name…). Renders monospace. */
  request: ReactNode;
  /** Optional explanation line under the request. */
  description?: ReactNode;
  /** Optional expandable details (e.g. full command, file diff). */
  details?: ReactNode;
  /** Pressing the primary "Approve" button. */
  onApprove?: () => unknown;
  /** Pressing "Deny". */
  onDeny?: () => unknown;
  /** Pressing "Always allow" — optional tertiary action. */
  onAlways?: () => unknown;
  /** The icon in the corner, already drawn. */
  icon?: ReactNode;
  /** The bot that asks. Its name and face stand above the title. */
  requestedBy?: { name: string; face?: BotFaceLook };
}

export const ApprovalCardView = forwardRef<HTMLElement, ApprovalCardViewProps>(
  (
    {
      className,
      severity = "warning",
      title,
      request,
      description,
      details,
      onApprove,
      onDeny,
      onAlways,
      icon,
      requestedBy,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const requestId = useId();
    const { pending, error, run } = useAsyncAction();
    const resolvedSeverity: ApprovalSeverity = severity ?? "warning";
    const Icon = ICON_FOR_SEVERITY[resolvedSeverity];
    return (
      <section
        data-slot="approval-card"
        ref={ref}
        role="alertdialog"
        aria-label={typeof title === "string" ? title : t("approvalCard.required")}
        aria-describedby={requestId}
        className={cn(cardVariants({ severity: resolvedSeverity }), className)}
        {...props}
      >
        <header className="flex items-start gap-3">
          <span
            className={cn("mt-0.5 inline-flex shrink-0", ICON_TONE[resolvedSeverity])}
            aria-hidden="true"
          >
            {icon ?? <Icon className="size-4" />}
          </span>
          <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-1">
            {requestedBy ? (
              <p className="text-body-sm text-muted-foreground flex min-w-0 items-center gap-2">
                {requestedBy.face ? (
                  <StillFace look={requestedBy.face} size={24} className="shrink-0" />
                ) : null}
                <span className="min-w-0 [overflow-wrap:anywhere]">{requestedBy.name}</span>
              </p>
            ) : null}
            <h4 className="font-display text-foreground text-title-md tracking-tight [overflow-wrap:anywhere]">
              {title}
            </h4>
            <code
              id={requestId}
              className="text-code-md text-muted-foreground font-mono [overflow-wrap:anywhere]"
            >
              {request}
            </code>
            {description ? (
              <p className="text-body-sm text-muted-foreground [overflow-wrap:anywhere]">
                {description}
              </p>
            ) : null}
          </div>
        </header>
        {details ? (
          <details className="border-border/40 bg-background/40 text-body-sm min-w-0 rounded-md border px-3 py-2 [overflow-wrap:anywhere]">
            <summary className="text-label text-muted-foreground focus-visible:ring-ring cursor-pointer rounded-sm py-1 font-mono select-none focus-visible:ring-2 focus-visible:outline-none">
              {t("approvalCard.showDetails")}
            </summary>
            {/* Details may hold preformatted text, which scrolls here and not on the page. */}
            <section
              aria-label={t("approvalCard.details")}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region has to be reachable by keyboard
              tabIndex={0}
              className="focus-visible:ring-ring mt-2 overflow-x-auto rounded-sm [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:outline-none"
            >
              {details}
            </section>
          </details>
        ) : null}
        {error !== undefined ? (
          <p role="alert" className="text-body-sm text-destructive [overflow-wrap:anywhere]">
            {t("approvalCard.failed", { reason: error })}
          </p>
        ) : null}
        <footer className="flex flex-wrap items-center justify-end gap-2">
          {pending ? (
            <p role="status" className="text-body-sm text-muted-foreground mr-auto">
              {t("approvalCard.sending")}
            </p>
          ) : null}
          {onAlways ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => run(onAlways)}
              aria-disabled={pending || undefined}
              className="aria-disabled:opacity-50"
            >
              {t("approvalCard.always")}
            </Button>
          ) : null}
          {onDeny ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => run(onDeny)}
              aria-disabled={pending || undefined}
              className="aria-disabled:opacity-50"
            >
              {t("approvalCard.deny")}
            </Button>
          ) : null}
          {onApprove ? (
            <Button
              size="sm"
              variant={resolvedSeverity === "destructive" ? "destructive" : "primary"}
              onClick={() => run(onApprove)}
              aria-disabled={pending || undefined}
              className="aria-disabled:opacity-50"
            >
              {t("approvalCard.approve")}
            </Button>
          ) : null}
        </footer>
      </section>
    );
  },
);
ApprovalCardView.displayName = "ApprovalCardView";
