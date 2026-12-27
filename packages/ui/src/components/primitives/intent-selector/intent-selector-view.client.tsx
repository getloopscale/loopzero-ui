"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Pencil } from "lucide-react";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/** An option with its icon drawn: a server component cannot hand a component to a client one. */
export interface IntentViewOption {
  id: string;
  label: string;
  description?: string;
  icon: ReactElement<{ className?: string }>;
  tileClassName?: string;
}

export interface IntentSelectorViewProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  value: string;
  options: IntentViewOption[];
  onChange?: (id: string) => void;
  /**
   * `menu` (default) — a pill trigger + Radix dropdown of options.
   * `tiles` — a responsive grid of tile buttons (icon chip + label), for a "what should we
   * build?" intent picker. Reproduces a coding agent's build-intent tiles.
   */
  layout?: "menu" | "tiles";
}

/** The same icon has another size on the button, on a tile and in the menu. */
const sized = (icon: IntentViewOption["icon"], className: string) => (
  <span aria-hidden="true" className={cn("inline-flex [&>*]:size-full", className)}>
    {icon}
  </span>
);

export const IntentSelectorView = forwardRef<HTMLButtonElement, IntentSelectorViewProps>(
  ({ className, value, options, onChange, layout = "menu", disabled, ...props }, ref) => {
    const t = useLabels();
    const current = options.find((o) => o.id === value) ?? options[0];

    if (layout === "tiles") {
      return (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset would change the layout box consumers style
        <div
          role="group"
          aria-label={props["aria-labelledby"] ? undefined : t("intentSelector.name")}
          {...(props as HTMLAttributes<HTMLElement>)}
          data-slot="intent-selector"
          data-layout="tiles"
          className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}
        >
          {options.length === 0 ? (
            <p className="text-body-sm text-muted-foreground col-span-full [overflow-wrap:anywhere]">
              {t("intentSelector.empty")}
            </p>
          ) : null}
          {options.map((opt) => {
            const selected = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange?.(opt.id)}
                aria-pressed={selected}
                disabled={disabled}
                className={cn(
                  "border-border/40 bg-card/60 flex min-h-24 min-w-0 flex-col justify-between rounded-xl border p-3 text-left",
                  "hover:border-primary/40 transition-colors",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  selected && "border-primary",
                )}
              >
                <span className="flex w-full items-start justify-between gap-2">
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg",
                      opt.tileClassName ?? "bg-muted text-muted-foreground",
                    )}
                  >
                    {sized(opt.icon, "size-4")}
                  </span>
                  {selected ? (
                    <Check className="text-primary size-3.5 shrink-0" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="text-foreground mt-3 w-full text-xs leading-snug font-medium [overflow-wrap:anywhere]">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            data-slot="intent-selector"
            ref={ref}
            type="button"
            disabled={disabled}
            className={cn(
              "border-border/60 bg-card inline-flex h-8 max-w-full min-w-0 items-center gap-2 rounded-full border px-3",
              "text-body-sm text-foreground font-sans font-medium",
              "duration-base ease-out-soft transition-colors",
              "hover:bg-muted",
              "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
              "disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            {...props}
          >
            {sized(current?.icon ?? <Pencil />, "text-muted-foreground size-3.5 shrink-0")}
            <span className="min-w-0 truncate" title={current?.label}>
              {current?.label ?? t("intentSelector.placeholder")}
            </span>
            <ChevronDown className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            collisionPadding={8}
            align="start"
            className={cn(
              "bg-popover text-popover-foreground z-50 min-w-[16rem] overflow-x-hidden overflow-y-auto rounded-lg border p-1 shadow-md",
              "max-h-[var(--radix-dropdown-menu-content-available-height)] max-w-[var(--radix-dropdown-menu-content-available-width)]",
              "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in",
              "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out",
            )}
          >
            {options.length === 0 ? (
              <DropdownMenu.Item disabled className="text-body-sm text-muted-foreground px-2 py-2">
                {t("intentSelector.empty")}
              </DropdownMenu.Item>
            ) : null}
            <DropdownMenu.RadioGroup value={value} onValueChange={(next) => onChange?.(next)}>
              {options.map((opt) => {
                return (
                  <DropdownMenu.RadioItem
                    key={opt.id}
                    value={opt.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-md px-2 py-2",
                      "text-body-sm",
                      "focus:bg-muted focus:outline-none",
                      "data-[highlighted]:bg-muted",
                    )}
                  >
                    {sized(opt.icon, "text-muted-foreground mt-0.5 size-4 shrink-0")}
                    <span className="flex min-w-0 flex-1 flex-col [overflow-wrap:anywhere]">
                      <span className="font-medium">{opt.label}</span>
                      {opt.description ? (
                        <span className="text-label text-muted-foreground">{opt.description}</span>
                      ) : null}
                    </span>
                    <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
                      <Check className="text-primary size-3.5" aria-hidden="true" />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                );
              })}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );
  },
);
IntentSelectorView.displayName = "IntentSelectorView";
