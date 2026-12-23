"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Switch } from "../../primitives/switch/index.js";

export interface AutopilotSwitchProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  checked: boolean;
  /** Changes the setting. The switch waits for a promise; a rejection shows its message. */
  onCheckedChange: (checked: boolean) => void | Promise<void>;
  /** Default "Autopilot". */
  label?: ReactNode;
  /** What the bots do on their own while it is on, and what still waits for a person. */
  description?: ReactNode;
  disabled?: boolean;
  /** Why the last change did not hold. Shown in place of a rejection. */
  error?: ReactNode;
}

/** AutopilotSwitch: lets the bots pass their gates without a person, with its consequence in words. */
const AutopilotSwitch = forwardRef<HTMLDivElement, AutopilotSwitchProps>(
  ({ className, checked, onCheckedChange, label, description, disabled, error, ...props }, ref) => {
    const id = useId();
    const t = useLabels();
    const action = useBotAction();
    return (
      <div
        data-slot="autopilot-switch"
        ref={ref}
        className={cn(
          "flex min-w-0 items-start justify-between gap-4 [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        <div className="grid min-w-0 grid-cols-1 gap-1">
          <label htmlFor={id} className="text-body-md w-fit font-medium">
            {label ?? t("autopilotSwitch.label")}
          </label>
          {description ? (
            <p id={`${id}-description`} className="text-body-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-body-sm text-destructive">
              {error}
            </p>
          ) : (
            <ActionError what={t("autopilotSwitch.error")} reason={action.error} />
          )}
        </div>
        <Switch
          id={id}
          size="lg"
          checked={checked}
          onCheckedChange={(next) => action.run(() => onCheckedChange(next))}
          disabled={disabled || action.pending}
          aria-describedby={description ? `${id}-description` : undefined}
        />
      </div>
    );
  },
);
AutopilotSwitch.displayName = "AutopilotSwitch";

export { AutopilotSwitch };
