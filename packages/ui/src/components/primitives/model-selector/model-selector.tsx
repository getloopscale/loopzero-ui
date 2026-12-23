"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

export interface ModelOption {
  id: string;
  label: string;
  /** Optional vendor hint shown small below the label. */
  vendor?: string;
  /** Optional tag e.g. "default", "fast", "smart". */
  tag?: string;
}

/**
 * How the trigger is drawn.
 *
 * - `pill`: a bordered pill with a brand-color dot.
 * - `quiet`: the model name in small mono text with a chevron, for the action row of a compact
 *   composer.
 */
export type ModelSelectorVariant = "pill" | "quiet";

interface ModelSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  value: string;
  options: ModelOption[];
  onChange?: (id: string) => void;
  /** Visual variant. Defaults to `"pill"`. */
  variant?: ModelSelectorVariant;
}

/**
 * ModelSelector — chip dropdown for picking the active LLM.
 *
 * Visual: pill with brand-color dot + label + chevron, or plain mono text with `variant="quiet"`.
 * Dropdown uses Radix Menu.
 */
const ModelSelector = forwardRef<HTMLButtonElement, ModelSelectorProps>(
  ({ className, value, options, onChange, variant = "pill", ...props }, ref) => {
    const t = useLabels();
    const current = options.find((o) => o.id === value) ?? options[0];
    const isQuiet = variant === "quiet";
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="model-selector"
            data-variant={variant}
            ref={ref}
            type="button"
            className={cn(
              "duration-base ease-out-soft inline-flex max-w-full min-w-0 items-center whitespace-nowrap transition-colors",
              isQuiet
                ? "text-muted-foreground hover:bg-muted hover:text-foreground h-7 gap-1 rounded-md px-2 font-mono text-xs"
                : "border-border/60 bg-card text-body-sm text-foreground hover:bg-muted h-8 gap-2 rounded-full border px-3 font-sans font-medium",
              "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
              "disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            {...props}
          >
            {isQuiet ? null : (
              <span className="bg-primary size-1.5 shrink-0 rounded-full" aria-hidden="true" />
            )}
            <span className="min-w-0 truncate" title={current?.label}>
              {current?.label ?? t("modelSelector.placeholder")}
            </span>
            <ChevronDown
              className={cn("shrink-0", isQuiet ? "size-3.5" : "text-muted-foreground size-3")}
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
              "bg-popover text-popover-foreground z-50 min-w-[14rem] overflow-x-hidden overflow-y-auto rounded-lg border p-1 shadow-md",
              "max-h-[var(--radix-dropdown-menu-content-available-height)] max-w-[var(--radix-dropdown-menu-content-available-width)]",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            {options.length === 0 ? (
              <DropdownMenu.Item disabled className="text-body-sm text-muted-foreground px-2 py-2">
                {t("modelSelector.empty")}
              </DropdownMenu.Item>
            ) : null}
            <DropdownMenu.RadioGroup value={value} onValueChange={(next) => onChange?.(next)}>
              {options.map((opt) => (
                <DropdownMenu.RadioItem
                  key={opt.id}
                  value={opt.id}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2",
                    "text-body-sm",
                    "focus:bg-muted focus:outline-none",
                    "data-[highlighted]:bg-muted",
                  )}
                >
                  <span className="flex min-w-0 flex-col [overflow-wrap:anywhere]">
                    <span className="font-medium">{opt.label}</span>
                    {opt.vendor ? (
                      <span className="text-label text-muted-foreground font-mono">
                        {opt.vendor}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {opt.tag ? (
                      <span className="bg-accent text-accent-foreground text-label inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono uppercase">
                        {opt.tag === "smart" ? (
                          <Sparkles className="size-3" aria-hidden="true" />
                        ) : null}
                        {opt.tag}
                      </span>
                    ) : null}
                    <DropdownMenu.ItemIndicator>
                      <Check className="text-primary size-3.5" aria-hidden="true" />
                    </DropdownMenu.ItemIndicator>
                  </span>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
ModelSelector.displayName = "ModelSelector";

export { ModelSelector };
