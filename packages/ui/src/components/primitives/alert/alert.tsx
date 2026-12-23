import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * Alert — persistent inline notice. Distinct from `Toast` (transient,
 * corner-positioned, multiple stackable) and `EmptyState` (centered card
 * for no-data affordances). Full-width-of-section banner that stays
 * visible until the user acts.
 *
 * `intent` drives icon + color tokens. `destructive` intent renders
 * `role="alert"` for assertive screen-reader announcement; the other
 * three intents render `role="status"` (polite). `onDismiss`, when
 * provided, renders a trailing `X` button. `action` slot accepts any
 * ReactNode (typically a `<Button>` or anchor).
 *
 * @example
 *   <Alert
 *     intent="warning"
 *     title="Verify your email"
 *     description="We sent a link to your email."
 *     action={<Button size="sm" onClick={resend}>Resend</Button>}
 *   />
 */
export type AlertIntent = "info" | "success" | "warning" | "destructive";

// `children` is Omitted (M87): Alert renders only its fixed slots (title/description/action). It never
// renders children — passing them silently dropped the body (#175). Rejecting `children` at the type
// level makes that whole bug class a compile error instead of a runtime data loss.
export interface AlertProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "role" | "children"> {
  intent?: AlertIntent;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
}

const INTENT: Record<
  AlertIntent,
  { icon: ElementType; border: string; bg: string; iconColor: string }
> = {
  info: {
    icon: Info,
    border: "border-primary/30",
    bg: "bg-primary/[0.04]",
    iconColor: "text-primary",
  },
  success: {
    icon: CheckCircle2,
    border: "border-success/30",
    bg: "bg-success/[0.04]",
    iconColor: "text-success",
  },
  warning: {
    icon: TriangleAlert,
    border: "border-warning/30",
    bg: "bg-warning/[0.04]",
    iconColor: "text-warning",
  },
  destructive: {
    icon: AlertCircle,
    border: "border-destructive/30",
    bg: "bg-destructive/[0.04]",
    iconColor: "text-destructive",
  },
};

const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, intent = "info", title, description, action, onDismiss, ...props }, ref) => {
    const t = useLabels();
    const config = INTENT[intent];
    const Icon = config.icon;
    const hasTitle = title !== undefined && title !== null;
    const hasDescription = description !== undefined && description !== null;
    const role = intent === "destructive" ? "alert" : "status";

    return (
      <div
        data-slot="alert"
        ref={ref}
        role={role}
        className={cn(
          "rounded-lg border",
          config.border,
          config.bg,
          "[overflow-wrap:anywhere]",
          hasTitle && hasDescription ? "p-4" : "p-3",
          className,
        )}
        {...props}
      >
        <div className="flex items-start gap-3">
          <Icon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", config.iconColor)} />
          <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-2">
            <div className="min-w-0 flex-1 basis-40">
              {hasTitle ? (
                <div className="text-body-sm text-foreground font-sans font-medium">{title}</div>
              ) : null}
              {hasDescription ? (
                <div
                  className={cn(
                    "text-body-sm text-muted-foreground font-sans",
                    hasTitle && "mt-0.5",
                  )}
                >
                  {description}
                </div>
              ) : null}
            </div>
            {action !== undefined && action !== null && action !== false ? (
              <div className="ml-auto max-w-full shrink-0">{action}</div>
            ) : null}
          </div>
          {onDismiss !== undefined ? (
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t("alert.dismiss")}
              className={cn(
                "text-muted-foreground -my-0.5 grid size-6 shrink-0 place-items-center rounded transition-colors",
                "hover:text-foreground",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              )}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
      </div>
    );
  },
);
Alert.displayName = "Alert";

export { Alert };
