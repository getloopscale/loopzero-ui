"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "../../../lib/cn.js";
import { Switch } from "../../primitives/switch/index.js";

export interface AutopilotSwitchProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: ReactNode;
  /** What the bots do on their own while it is on, and what still waits for a person. */
  description?: ReactNode;
  disabled?: boolean;
  /** Why the last change did not hold. */
  error?: ReactNode;
}

/** AutopilotSwitch: lets the bots pass their gates without a person, with its consequence in words. */
const AutopilotSwitch = forwardRef<HTMLDivElement, AutopilotSwitchProps>(
  (
    {
      className,
      checked,
      onCheckedChange,
      label = "Autopilot",
      description,
      disabled,
      error,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    return (
      <div
        data-slot="autopilot-switch"
        ref={ref}
        className={cn("flex items-start justify-between gap-4", className)}
        {...props}
      >
        <div className="grid min-w-0 gap-1">
          <label htmlFor={id} className="text-body-md w-fit font-medium">
            {label}
          </label>
          {description ? (
            <p id={`${id}-description`} className="text-body-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-body-sm text-destructive break-words">
              {error}
            </p>
          ) : null}
        </div>
        <Switch
          id={id}
          size="lg"
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          aria-describedby={description ? `${id}-description` : undefined}
        />
      </div>
    );
  },
);
AutopilotSwitch.displayName = "AutopilotSwitch";

export { AutopilotSwitch };
