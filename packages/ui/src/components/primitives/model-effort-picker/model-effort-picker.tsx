"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Cpu } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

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
  /** Defaults to "Low", "Medium" and "High", shown in the locale of the `I18nProvider`. */
  effortOptions?: string[];
  onEffortChange: (effort: string) => void;
}

const DEFAULT_EFFORTS = ["Low", "Medium", "High"];

const DEFAULT_EFFORT_LABEL: Partial<Record<string, MessageKey>> = {
  Low: "modelEffortPicker.low",
  Medium: "modelEffortPicker.medium",
  High: "modelEffortPicker.high",
};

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
    const t = useLabels();
    const active = models.find((m) => m.id === model) ?? models[0];
    const activeName = active?.name ?? t("modelEffortPicker.noModel");
    const efforts = effortOptions ?? DEFAULT_EFFORTS;
    // The words of the caller stay as they came, only the built-in ones are translated.
    const effortLabel = (option: string) => {
      const key = effortOptions ? undefined : DEFAULT_EFFORT_LABEL[option];
      return key ? t(key) : option;
    };
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="model-effort-picker"
            ref={ref}
            type="button"
            aria-label={t("modelEffortPicker.trigger", {
              model: activeName,
              effort: effortLabel(effort),
            })}
            className={cn(
              "group border-border/60 bg-background inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-xs",
              "hover:border-primary/40 transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              "disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            {...props}
          >
            <span className="bg-primary/15 text-primary flex size-4 shrink-0 items-center justify-center rounded">
              <Cpu className="size-3" aria-hidden="true" />
            </span>
            <span className="text-foreground min-w-0 truncate font-medium" title={active?.name}>
              {activeName}
            </span>
            <span className="text-muted-foreground" aria-hidden="true">
              ·
            </span>
            <span className="text-muted-foreground shrink-0">{effortLabel(effort)}</span>
            <ChevronDown
              className="text-muted-foreground size-3 shrink-0 transition-transform group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            collisionPadding={8}
            align="end"
            className={cn(
              "bg-popover text-popover-foreground z-50 w-72 overflow-x-hidden overflow-y-auto rounded-lg border p-1 shadow-md",
              "max-h-[var(--radix-dropdown-menu-content-available-height)] max-w-[var(--radix-dropdown-menu-content-available-width)]",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            <DropdownMenu.Label className="text-muted-foreground px-2 py-1.5 font-mono text-xs tracking-wide uppercase">
              {t("modelEffortPicker.model")}
            </DropdownMenu.Label>
            {models.length === 0 ? (
              <DropdownMenu.Item disabled className="text-body-sm text-muted-foreground px-2 py-2">
                {t("modelSelector.empty")}
              </DropdownMenu.Item>
            ) : null}
            <DropdownMenu.RadioGroup
              value={model}
              onValueChange={onModelChange}
              aria-label={t("modelEffortPicker.model")}
            >
              {models.map((option) => (
                <DropdownMenu.RadioItem
                  key={option.id}
                  value={option.id}
                  className={cn(
                    "flex cursor-pointer items-start justify-between gap-3 rounded-md px-2 py-2",
                    "focus:bg-muted data-[highlighted]:bg-muted focus:outline-none",
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-0.5 [overflow-wrap:anywhere]">
                    <span className="text-foreground text-sm leading-none font-medium">
                      {option.name}
                    </span>
                    {option.blurb ? (
                      <span className="text-muted-foreground text-xs">{option.blurb}</span>
                    ) : null}
                    <span className="text-muted-foreground font-mono text-[10px]">{option.id}</span>
                  </span>
                  <DropdownMenu.ItemIndicator className="shrink-0">
                    <Check className="text-primary size-3.5" aria-hidden="true" />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
            <DropdownMenu.Separator className="bg-border/60 my-1 h-px" />
            <DropdownMenu.Label className="text-muted-foreground px-2 py-1.5 font-mono text-xs tracking-wide uppercase">
              {t("modelEffortPicker.effort")}
            </DropdownMenu.Label>
            <DropdownMenu.RadioGroup
              value={effort}
              onValueChange={onEffortChange}
              aria-label={t("modelEffortPicker.effort")}
            >
              {efforts.map((option) => (
                <DropdownMenu.RadioItem
                  key={option}
                  value={option}
                  className={cn(
                    "text-body-sm flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5",
                    "focus:bg-muted data-[highlighted]:bg-muted focus:outline-none",
                  )}
                >
                  <span className="min-w-0 [overflow-wrap:anywhere]">{effortLabel(option)}</span>
                  <DropdownMenu.ItemIndicator className="shrink-0">
                    <Check className="text-primary size-3.5" aria-hidden="true" />
                  </DropdownMenu.ItemIndicator>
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
