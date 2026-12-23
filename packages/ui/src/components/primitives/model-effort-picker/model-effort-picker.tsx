"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, Sparkles } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";

export interface ModelEffortOption {
  id: string;
  name: string;
  /** Short one-line description shown under the name. */
  blurb?: string;
}

interface ModelEffortPickerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  models: ModelEffortOption[];
  model: string;
  onModelChange: (id: string) => void;
  effort: string;
  effortOptions?: string[];
  onEffortChange: (effort: string) => void;
}

const DEFAULT_EFFORTS = ["Low", "Medium", "High"];

/**
 * ModelEffortPicker — the composer's single combined dropdown for a coding agent: pick the
 * model (name + blurb + id) and the reasoning effort in one control. The trigger shows the
 * active model and effort; the menu is two Radix radio groups separated by a rule.
 */
const ModelEffortPicker = forwardRef<HTMLButtonElement, ModelEffortPickerProps>(
  (
    { className, models, model, onModelChange, effort, effortOptions, onEffortChange, ...props },
    ref,
  ) => {
    const active = models.find((m) => m.id === model) ?? models[0];
    const efforts = effortOptions ?? DEFAULT_EFFORTS;
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="model-effort-picker"
            ref={ref}
            type="button"
            aria-label={`Model picker — ${active?.name ?? "model"}, ${effort} effort`}
            className={cn(
              "group border-border/60 bg-background inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs",
              "hover:border-primary/40 transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              className,
            )}
            {...props}
          >
            <span className="bg-primary/15 text-primary flex size-4 items-center justify-center rounded">
              <Sparkles className="size-3" aria-hidden="true" />
            </span>
            <span className="text-foreground font-medium">{active?.name}</span>
            <span className="text-muted-foreground/60" aria-hidden="true">
              ·
            </span>
            <span className="text-muted-foreground">{effort}</span>
            <ChevronDown
              className="text-muted-foreground size-3 transition-transform group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            align="end"
            className={cn(
              "bg-popover text-popover-foreground z-50 w-72 overflow-hidden rounded-lg border p-1 shadow-md",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            <DropdownMenu.Label className="text-muted-foreground px-2 py-1.5 text-xs tracking-wide uppercase">
              Model
            </DropdownMenu.Label>
            <DropdownMenu.RadioGroup value={model} onValueChange={onModelChange}>
              {models.map((option) => (
                <DropdownMenu.RadioItem
                  key={option.id}
                  value={option.id}
                  className={cn(
                    "flex cursor-pointer items-start rounded-md px-2 py-2",
                    "focus:bg-muted data-[highlighted]:bg-muted focus:outline-none",
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-foreground text-sm leading-none font-medium">
                      {option.name}
                    </span>
                    {option.blurb ? (
                      <span className="text-muted-foreground text-xs">{option.blurb}</span>
                    ) : null}
                    <span className="text-muted-foreground/60 font-mono text-[10px]">
                      {option.id}
                    </span>
                  </span>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
            <DropdownMenu.Separator className="bg-border/60 my-1 h-px" />
            <DropdownMenu.Label className="text-muted-foreground px-2 py-1.5 text-xs tracking-wide uppercase">
              Reasoning effort
            </DropdownMenu.Label>
            <DropdownMenu.RadioGroup value={effort} onValueChange={onEffortChange}>
              {efforts.map((option) => (
                <DropdownMenu.RadioItem
                  key={option}
                  value={option}
                  className={cn(
                    "text-body-sm cursor-pointer rounded-md px-2 py-1.5",
                    "focus:bg-muted data-[highlighted]:bg-muted focus:outline-none",
                  )}
                >
                  {option}
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
ModelEffortPicker.displayName = "ModelEffortPicker";

export type { ModelEffortPickerProps };
export { ModelEffortPicker };
