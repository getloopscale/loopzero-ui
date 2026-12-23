import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, Lock, ShieldCheck } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import type { BotFaceLook } from "../../../lib/bot-face/drawing.js";
import { StillFace } from "../../../lib/bot-face/still-face.js";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";
import { Button } from "../../primitives/button/index.js";

/**
 * ApprovalCard — inline pause-and-ask card for an agent stream.
 *
 * Used when the agent wants to perform an action that requires the user's
 * consent (run a destructive command, use a new tool, edit outside the
 * sandbox, etc.). Renders as a bordered card inside the conversation stream,
 * pauses the visual flow, and exposes Deny / Approve / Always-allow actions.
 */

const cardVariants = cva(
  "border-border duration-base ease-out-soft grid w-full gap-3 rounded-xl border p-4 transition-colors",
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

type ApprovalSeverity = NonNullable<VariantProps<typeof cardVariants>["severity"]>;

interface ApprovalCardProps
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
  onApprove?: () => void;
  /** Pressing "Deny". */
  onDeny?: () => void;
  /** Pressing "Always allow" — optional tertiary action. */
  onAlways?: () => void;
  /** Customise the icon shown in the corner. */
  icon?: IconComponent;
  /** The bot that asks. Its name and face stand above the title. */
  requestedBy?: { name: string; face?: BotFaceLook };
}

const ApprovalCard = forwardRef<HTMLElement, ApprovalCardProps>(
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
    const resolvedSeverity: ApprovalSeverity = severity ?? "warning";
    const Icon = icon ?? ICON_FOR_SEVERITY[resolvedSeverity];
    return (
      <section
        data-slot="approval-card"
        ref={ref}
        role="alertdialog"
        aria-label={typeof title === "string" ? title : "Approval required"}
        className={cn(cardVariants({ severity: resolvedSeverity }), className)}
        {...props}
      >
        <header className="flex items-start gap-3">
          <span
            className={cn("mt-0.5 inline-flex shrink-0", ICON_TONE[resolvedSeverity])}
            aria-hidden="true"
          >
            <Icon className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-1">
            {requestedBy ? (
              <p className="text-body-sm text-muted-foreground flex min-w-0 items-center gap-2">
                {requestedBy.face ? (
                  <StillFace look={requestedBy.face} size={24} className="shrink-0" />
                ) : null}
                <span className="min-w-0 break-words">{requestedBy.name}</span>
              </p>
            ) : null}
            <h4 className="font-display text-foreground text-title-md tracking-tight">{title}</h4>
            <code className="text-code-md text-muted-foreground overflow-hidden font-mono break-words">
              {request}
            </code>
            {description ? (
              <p className="text-body-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </header>
        {details ? (
          <details className="border-border/40 bg-background/40 text-body-sm rounded-md border px-3 py-2">
            <summary className="text-label text-muted-foreground cursor-pointer font-mono select-none">
              Show details
            </summary>
            <div className="mt-2 break-words">{details}</div>
          </details>
        ) : null}
        <footer className="flex flex-wrap items-center justify-end gap-2">
          {onAlways ? (
            <Button size="sm" variant="ghost" onClick={onAlways}>
              Always allow
            </Button>
          ) : null}
          {onDeny ? (
            <Button size="sm" variant="secondary" onClick={onDeny}>
              Deny
            </Button>
          ) : null}
          {onApprove ? (
            <Button
              size="sm"
              variant={resolvedSeverity === "destructive" ? "destructive" : "primary"}
              onClick={onApprove}
            >
              Approve
            </Button>
          ) : null}
        </footer>
      </section>
    );
  },
);
ApprovalCard.displayName = "ApprovalCard";

export { ApprovalCard, type ApprovalSeverity };
